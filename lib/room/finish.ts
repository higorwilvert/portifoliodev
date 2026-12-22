import * as T from "three";
import { depth } from "./lit";

// Reduzir, espalhar e revelar moram no mesmo programa, escolhido por `stage`: a placa monta um só na abertura.
const vertexShader = `in vec3 position; in vec2 uv; out vec2 coord; void main(){ coord=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const fragmentShader = `precision highp float;
in vec2 coord; out vec4 color;
uniform sampler2D image, glow; uniform vec2 pixel; uniform float cut; uniform int stage;
vec3 pick(vec2 o){ vec3 c=min(texture(image,coord+o*pixel).rgb,vec3(9.)); return cut>0. ? c*smoothstep(cut,cut+1.1,max(c.r,max(c.g,c.b))) : c; }
vec3 reduce(){ return pick(vec2(0.))*.4+(pick(vec2(1.,1.))+pick(vec2(-1.,1.))+pick(vec2(1.,-1.))+pick(vec2(-1.,-1.)))*.15; }
vec3 spread(){
  vec3 c=texture(image,coord).rgb*4.;
  for(int i=0;i<4;i++){ vec2 o=i<2?vec2(float(i)*2.-1.,0.):vec2(0.,float(i)*2.-5.); c+=texture(image,coord+o*pixel).rgb*2.; c+=texture(image,coord+(i<2?vec2(o.x,o.x):vec2(o.y,-o.y))*pixel).rgb; }
  return c/16.;
}
vec3 develop(){
  vec3 c=texture(image,coord).rgb+texture(glow,coord).rgb*.08;
  vec2 q=coord-.5;
  c*=1.-dot(q,q)*.62;
  c*=1.24;
  // Curva de filme: sombra com corpo, luz forte que satura sem estourar.
  c=c*(c*2.51+.03)/(c*(c*2.43+.59)+.14);
  c=clamp(mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.1),0.,1.);
  c=mix(c*12.92,pow(c,vec3(.41666))*1.055-.055,step(.0031308,c)); // luz linear para a tela
  return c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
}
void main(){ color=vec4(stage==0 ? reduce() : stage==1 ? spread() : develop(),1.); }`;
const pass = (stage: number, blending: T.Blending = T.NoBlending) =>
  new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    vertexShader,
    fragmentShader,
    uniforms: { stage: { value: stage }, image: { value: null }, glow: { value: null }, pixel: { value: new T.Vector2() }, cut: { value: 0 } },
    depthTest: false,
    depthWrite: false,
    blending,
    transparent: true,
  });

// Acabamento da imagem: a cena sai em luz linear, ganha brilho em volta
// do que é luz de verdade e uma curva de filme no final.
export function finish(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const hdr = renderer.extensions.has("EXT_color_buffer_float") || renderer.extensions.has("EXT_color_buffer_half_float");
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType;
  const flat = { type, depthBuffer: false, generateMipmaps: false };
  const target = new T.WebGLRenderTarget(1, 1, { type, samples: 4 });
  const glow = Array.from({ length: 4 }, () => new T.WebGLRenderTarget(1, 1, flat));

  const down = pass(0), up = pass(1, T.AdditiveBlending), lens = pass(2);
  lens.uniforms.image.value = target.texture;
  lens.uniforms.glow.value = glow[0].texture;

  const screen = new T.Scene(), flatCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), lens);
  quad.frustumCulled = false;
  screen.add(quad);
  function run(material: T.RawShaderMaterial, to: T.WebGLRenderTarget | null) {
    quad.material = material;
    renderer.setRenderTarget(to);
    renderer.render(screen, flatCamera);
  }
  return {
    // Compila os materiais em segundo plano, já no formato do alvo, para não travar o primeiro quadro.
    prepare(scene: T.Scene, part: T.Object3D = scene) {
      renderer.setRenderTarget(target);
      if (part === scene) [lens, depth].forEach((m) => ((quad.material = m), renderer.compile(screen, flatCamera)));
      return renderer.compileAsync(part, camera, scene);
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
      [down, up, lens, depth].forEach((m) => m.dispose()); // `depth` vive entre visitas: sem isto, seguraria o quarto antigo na memória
      [target, ...glow].forEach((t) => t.dispose());
    },
  };
}
