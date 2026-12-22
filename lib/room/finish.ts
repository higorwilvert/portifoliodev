import * as T from "three";

const vertexShader = `varying vec2 coord; void main(){ coord=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (fragmentShader: string, uniforms: Record<string, unknown>) =>
  new T.ShaderMaterial({
    vertexShader,
    fragmentShader: "varying vec2 coord;\n" + fragmentShader,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
    depthTest: false,
    depthWrite: false,
  });

// Acabamento da imagem: a cena sai em luz linear, ganha brilho em volta
// do que é luz de verdade e uma curva de filme no final.
export function finish(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const small = matchMedia("(pointer: coarse)").matches;
  const hdr = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float");
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType;
  const flat = { type, depthBuffer: false, generateMipmaps: false };
  const target = new T.WebGLRenderTarget(1, 1, { type, samples: 4 });
  const glow = Array.from({ length: 4 }, () => new T.WebGLRenderTarget(1, 1, flat));

  const down = pass(
    `uniform sampler2D image; uniform vec2 pixel; uniform float cut;
vec3 pick(vec2 o){ vec3 c=min(texture2D(image,coord+o*pixel).rgb,vec3(9.)); return cut>0. ? c*smoothstep(cut,cut+1.1,max(c.r,max(c.g,c.b))) : c; }
void main(){ gl_FragColor=vec4(pick(vec2(0.))*.4+(pick(vec2(1.,1.))+pick(vec2(-1.,1.))+pick(vec2(1.,-1.))+pick(vec2(-1.,-1.)))*.15,1.); }`,
    { image: null, pixel: new T.Vector2(), cut: 0 },
  );
  const up = pass(
    `uniform sampler2D image; uniform vec2 pixel;
void main(){ vec3 c=texture2D(image,coord).rgb*4.;
for(int i=0;i<4;i++){ vec2 o=i<2?vec2(float(i)*2.-1.,0.):vec2(0.,float(i)*2.-5.); c+=texture2D(image,coord+o*pixel).rgb*2.; c+=texture2D(image,coord+(i<2?vec2(o.x,o.x):vec2(o.y,-o.y))*pixel).rgb; }
gl_FragColor=vec4(c/16.,1.); }`,
    { image: null, pixel: new T.Vector2() },
  );
  up.blending = T.AdditiveBlending;
  up.transparent = true;
  const lens = pass(
    `uniform sampler2D image, glow;
void main(){
  vec3 c=texture2D(image,coord).rgb;
  c+=texture2D(glow,coord).rgb*.08;
  vec2 q=coord-.5;
  c*=1.-dot(q,q)*.62;
  c*=1.24;
  // Curva de filme: sombra com corpo, luz forte que satura sem estourar.
  c=c*(c*2.51+.03)/(c*(c*2.43+.59)+.14);
  c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.1);
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
}`,
    { image: target.texture, glow: glow[0].texture },
  );

  const screen = new T.Scene(), flatCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), lens);
  quad.frustumCulled = false;
  screen.add(quad);
  function run(material: T.ShaderMaterial, to: T.WebGLRenderTarget | null) {
    quad.material = material;
    renderer.setRenderTarget(to);
    renderer.render(screen, flatCamera);
  }
  return {
    // Compila os materiais em segundo plano, já no formato do alvo, para não travar o primeiro quadro.
    async prepare(scene: T.Scene) {
      renderer.setRenderTarget(target);
      await renderer.compileAsync(scene, camera);
    },
    resize() {
      const { width, height } = renderer.domElement;
      target.setSize(width, height);
      const w = Math.ceil(width / 2), h = Math.ceil(height / 2);
      glow.forEach((g, i) => g.setSize(Math.max(2, w >> i), Math.max(2, h >> i)));
    },
    draw(scene: T.Scene) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.autoClear = false;
      let from: T.WebGLRenderTarget = target;
      for (const to of glow) {
        down.uniforms.image.value = from.texture;
        down.uniforms.cut.value = from === target ? 0.95 : 0;
        down.uniforms.pixel.value.set(1 / from.width, 1 / from.height);
        run(down, to);
        from = to;
      }
      for (let i = glow.length - 1; i > 0; i--) {
        up.uniforms.image.value = glow[i].texture;
        up.uniforms.pixel.value.set(1 / glow[i].width, 1 / glow[i].height);
        run(up, glow[i - 1]);
      }
      run(lens, null);
      renderer.autoClear = true;
    },
    dispose() {
      quad.geometry.dispose();
      [down, up, lens].forEach((m) => m.dispose());
      [target, ...glow].forEach((t) => t.dispose());
    },
  };
}
