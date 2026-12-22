import * as T from "three";

// Receita única para tudo que recebe luz. Cada receita diferente é um programa que a placa de vídeo
// monta na primeira visita: no iPhone, nove variações quase iguais seguravam o quarto por muito tempo.
// O que muda de uma peça para outra entra como número (uniform ou atributo), nunca como código.
const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
white.needsUpdate = true;

type Own = {
  screen?: { value: number }; // tela do PC: relógio da varredura
  fur?: T.Vector3; // cabeça do Cadu: onde fica o centro do crânio
};
export function lit(look: T.MeshStandardMaterialParameters, own: Own = {}) {
  const map = look.map ?? white;
  const m = new T.MeshStandardMaterial({
    metalness: 0,
    bumpScale: 0,
    blending: look.transparent ? T.NormalBlending : T.NoBlending, // peça opaca e etiqueta dividem a receita
    ...look,
    map,
    bumpMap: map,
  });
  m.userData.own = {
    isScreen: { value: own.screen ? 1 : 0 },
    scan: own.screen ?? { value: 0 },
    isFur: { value: own.fur ? 1 : 0 },
    skull: { value: own.fur ?? new T.Vector3() },
  };
  m.onBeforeCompile = recipe;
  return m;
}

// Sem o atributo, `tint` e `finish` valem zero e fica só a cor do material.
function recipe(this: T.Material, s: T.WebGLProgramParametersWithUniforms) {
  Object.assign(s.uniforms, this.userData.own);
  s.vertexShader = s.vertexShader
    .replace("#include <common>", "#include <common>\nattribute vec3 tint; attribute vec2 finish; varying vec3 vTint, vPlace; varying vec2 vFinish;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTint = tint; vFinish = finish; vPlace = position;");
  s.fragmentShader = s.fragmentShader
    .replace("#include <common>", "#include <common>\n" + PARS)
    .replace("#include <map_fragment>", "vec4 texel = texture2D(map, vMapUv);\ndiffuseColor = vec4(diffuse + vTint, opacity) * texel;\nif (isFur > .5) diffuseColor.rgb = fur(diffuseColor.rgb, vPlace - skull);")
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = roughness + vFinish.x;")
    .replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness + vFinish.y;")
    .replace("#include <normal_fragment_maps>", "if (bumpScale > 0.) normal = perturbNormalArb(-vViewPosition, normal, dHdxy_fwd(), faceDirection);")
    .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance *= texel.rgb;
if (isScreen > .5) {
  float roll = fract(vMapUv.y + scan*.11);
  totalEmissiveRadiance *= .97 + .02*sin(scan*47.) + .13*smoothstep(.0,.05,roll)*smoothstep(.16,.05,roll);
}`)
    .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular *= 1. - isScreen;"); // sem o ponto de luz estourado no meio da tela
}

const PARS = `varying vec3 vTint, vPlace; varying vec2 vFinish;
uniform float isScreen, scan, isFur; uniform vec3 skull;
// Pelo da cabeça do Cadu. A pele preta do nariz e o beiço são desenhados aqui, nas medidas de scripts/cadu.mjs.
vec3 fur(vec3 coat, vec3 spot){
  float blur = length(fwidth(spot)) * .7 + .0006;
  float nose = (length(vec2(spot.x/.0525, (spot.y+.004)/.0455)) - 1. + .035*sin(spot.x*95.+.9) + .02*sin(spot.x*230.)) * .05;
  nose = max(nose, .17 - spot.z);
  vec3 black = vec3(.013,.01,.012);
  // Por dentro da boca: abaixo do beiço de cima e acima da borda do queixo.
  float jaw = (spot.y+.12)*.8309 + (spot.z-.115)*.5564;
  float lips = max(max(spot.y+.1, .0215-jaw), .118-spot.z);
  // Do canto sai um risco que sobe pela bochecha: o sorriso.
  float back = clamp((.136-spot.z)/.052, 0., 1.);
  float crease = max(abs(spot.y+.103-.034*back*back) - .0046*(1.-.8*back*back), max(spot.z-.14, .084-spot.z));
  vec3 inside = mix(black, vec3(.24,.04,.05), smoothstep(.003, .011, -lips));
  coat = mix(inside, coat, smoothstep(-blur, blur, min(lips, crease)));
  return mix(black, coat, smoothstep(-blur, blur, nose));
}
`;

// O mesmo para o que só brilha ou só mancha: lâmpadas, sombras de contato, legendas e brilhos.
export function flat(look: T.MeshBasicMaterialParameters) {
  const m = new T.MeshBasicMaterial({ map: white, blending: look.transparent ? T.NormalBlending : T.NoBlending, ...look });
  m.onBeforeCompile = plain;
  return m;
}
function plain(s: T.WebGLProgramParametersWithUniforms) {
  s.vertexShader = `varying vec2 at; varying vec3 hue;
void main(){
  at=uv; hue=vec3(1.); vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
  p=instanceMatrix*p; hue=instanceColor;
#endif
  gl_Position=projectionMatrix*modelViewMatrix*p;
}`;
  s.fragmentShader = `uniform vec3 diffuse; uniform float opacity; uniform sampler2D map; varying vec2 at; varying vec3 hue;
void main(){ gl_FragColor=vec4(diffuse*hue,opacity)*texture2D(map,at); }`;
}

// Profundidade para as sombras, sem as variações que o three.js carrega junto.
export const depth = new T.RawShaderMaterial({
  glslVersion: T.GLSL3,
  vertexShader: "uniform mat4 projectionMatrix, modelViewMatrix; in vec3 position; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `precision highp float; out vec4 color; ${T.ShaderChunk.packing} void main(){ color=packDepthToRGBA(gl_FragCoord.z); }`,
  blending: T.NoBlending,
});
