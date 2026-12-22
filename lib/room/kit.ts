import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Surface = string | T.Material;
export type Parent = T.Object3D;
export type Point = [number, number, number];
export type Pen = CanvasRenderingContext2D;
// O que se mexe sozinho entra em `ticks`. O que reage ao toque entra em `pokes`, pelo nome do objeto.
export type Moment = { t: number; dt: number; bass: number; playing: boolean; lean: T.Vector2 };
export type Life = { ticks: ((now: Moment) => void)[]; pokes: Record<string, () => void> };

export function texture(w: number, h: number, draw: (c: Pen) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
// Impressos e tecidos. Com relevo, a própria textura marca os veios e a trama.
export const paper = (map: T.Texture, roughness = 0.82, relief = 0) =>
  new T.MeshStandardMaterial({ map, roughness, side: T.DoubleSide, bumpMap: relief ? map : null, bumpScale: relief });
// `power` acima de 1 passa do branco: é o que acende o brilho no acabamento da imagem.
export function luminous(color: string, map: T.Texture | null = null, power = 1) {
  const m = new T.MeshBasicMaterial({ color, map, side: T.DoubleSide });
  m.color.multiplyScalar(power);
  return m;
}
// Cor lisa com acabamento próprio. As peças paradas são unidas em `batch`.
export function solid(color: string, roughness = 0.62, metalness = 0) {
  const m = new T.MeshStandardMaterial({ color, roughness, metalness });
  m.userData.solid = true;
  return m;
}
export function group(p: Parent, x = 0, y = 0, z = 0, name = "") {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  g.name = name;
  return g;
}
export function mesh(p: Parent, m: Surface, geometry: T.BufferGeometry, x: number, y: number, z: number) {
  const mat = typeof m === "string" ? solid(m) : m;
  const obj = new T.Mesh(geometry, mat);
  obj.position.set(x, y, z);
  p.add(obj);
  obj.receiveShadow = true;
  obj.castShadow = !mat.transparent && !(mat instanceof T.MeshBasicMaterial);
  return obj;
}
const boxes = new Map<string, T.BufferGeometry>();
export function box(p: Parent, m: Surface, x: number, y: number, z: number, w: number, h: number, d: number, r = 0) {
  // Peças repetidas, como as teclas, dividem a mesma forma.
  const id = [w, h, d, r].join();
  if (!boxes.has(id)) boxes.set(id, r ? new RoundedBoxGeometry(w, h, d, r < 0.006 ? 1 : 3, r) : new T.BoxGeometry(w, h, d));
  return mesh(p, m, boxes.get(id)!, x, y, z);
}
export function panel(p: Parent, m: Surface, x: number, y: number, z: number, w: number, h: number) {
  const obj = mesh(p, m, new T.PlaneGeometry(w, h), x, y, z);
  obj.castShadow = false;
  return obj;
}
export function ball(p: Parent, m: Surface, x: number, y: number, z: number, w: number, h = w, d = w, segments = 20) {
  const o = mesh(p, m, new T.SphereGeometry(1, segments, Math.max(8, segments / 2)), x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function cylinder(p: Parent, m: Surface, x: number, y: number, z: number, r: number, h: number, bottom = r, sides = 24) {
  return mesh(p, m, new T.CylinderGeometry(r, bottom, h, sides), x, y, z);
}
export function disk(p: Parent, m: Surface, x: number, y: number, z: number, r: number, d = 0.01) {
  const o = cylinder(p, m, x, y, z, r, d);
  o.rotation.x = Math.PI / 2;
  return o;
}
export function pipe(p: Parent, m: Surface, r: number, pts: Point[]) {
  return mesh(
    p,
    m,
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))), Math.max(4, pts.length * 7), r, 10),
    0,
    0,
    0,
  );
}
export function softSpot(color: string, opacity: number, light = false) {
  const map = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.42, "#ffffff88");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  return new T.MeshBasicMaterial({
    color,
    map,
    opacity,
    transparent: true,
    depthWrite: false,
    blending: light ? T.AdditiveBlending : T.NormalBlending,
  });
}
export function contact(p: Parent, x: number, y: number, z: number, w: number, d: number, amount = 0.76) {
  const obj = panel(p, softSpot("#190c10", amount), x, y + 0.001, z, w, d);
  obj.rotation.x = -Math.PI / 2;
  return obj;
}
export function label(
  p: Parent,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  text: string,
  color = "#23202d",
  font = "bold 52px Arial",
) {
  const map = texture(Math.round((72 * w) / h), 72, (c) => {
    c.font = font;
    c.textAlign = "center";
    c.fillStyle = color;
    c.fillText(text, c.canvas.width / 2, 54, c.canvas.width * 0.98);
  });
  return panel(p, new T.MeshStandardMaterial({ map, roughness: 0.7, transparent: true, alphaTest: 0.1, depthWrite: false }), x, y, z, w, h);
}

// Agrupa as peças imóveis por objeto clicável. Uma chamada por grupo de cores,
// sem perder os alvos do raycaster nem juntar o que se mexe (`userData.live`).
export function batch(root: Parent) {
  root.updateMatrixWorld(true);
  const buckets = new Map<Parent, T.Mesh[]>();
  root.traverse((o) => {
    if (!(o instanceof T.Mesh) || !(o.material as T.Material).userData?.solid) return;
    let parent = o.parent!;
    while (parent !== root && !parent.name && !parent.userData.live) parent = parent.parent!;
    if (!buckets.has(parent)) buckets.set(parent, []);
    buckets.get(parent)!.push(o);
  });
  const mat = new T.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 1 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 finish; varying vec2 vFinish;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFinish = finish;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vFinish;")
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vFinish.x;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vFinish.y;");
  };
  // Escreve tudo direto em um buffer por grupo. Clonar e unir peça por peça dobrava o tempo de abertura.
  const matrix = new T.Matrix4(), turn = new T.Matrix3(), v = new T.Vector3();
  for (const [parent, parts] of buckets) {
    const total = parts.reduce((n, { geometry: g }) => n + g.attributes.position.count, 0);
    const position = new Float32Array(total * 3), normal = new Float32Array(total * 3), colors = new Float32Array(total * 3), finish = new Float32Array(total * 2);
    const index: number[] = [];
    const back = parent.matrixWorld.clone().invert();
    let at = 0;
    for (const o of parts) {
      const g = o.geometry, { position: p, normal: n, color: own } = g.attributes; // as esculturas já vêm pintadas
      const { color, roughness, metalness } = o.material as T.MeshStandardMaterial;
      turn.getNormalMatrix(matrix.multiplyMatrices(back, o.matrixWorld));
      for (let i = 0; i < p.count; i++) {
        const k = at + i;
        v.fromBufferAttribute(p, i).applyMatrix4(matrix).toArray(position, k * 3);
        v.fromBufferAttribute(n, i).applyNormalMatrix(turn).toArray(normal, k * 3);
        colors[k * 3] = color.r * (own ? own.getX(i) : 1);
        colors[k * 3 + 1] = color.g * (own ? own.getY(i) : 1);
        colors[k * 3 + 2] = color.b * (own ? own.getZ(i) : 1);
        finish[k * 2] = roughness;
        finish[k * 2 + 1] = metalness;
      }
      const faces = g.index?.array;
      for (let i = 0; i < (faces?.length ?? p.count); i++) index.push(at + (faces ? faces[i] : i));
      at += p.count;
      o.removeFromParent();
      (o.material as T.Material).dispose();
    }
    const merged = new T.BufferGeometry();
    merged.setAttribute("position", new T.BufferAttribute(position, 3));
    merged.setAttribute("normal", new T.BufferAttribute(normal, 3));
    merged.setAttribute("color", new T.BufferAttribute(colors, 3));
    merged.setAttribute("finish", new T.BufferAttribute(finish, 2));
    merged.setIndex(index);
    mesh(parent, mat, merged, 0, 0, 0);
  }
}
export function dispose(root: Parent) {
  const materials = new Set<T.Material>();
  const textures = new Set<T.Texture>();
  root.traverse((o) => {
    if (o instanceof T.Light) o.dispose();
    if (!(o instanceof T.Mesh || o instanceof T.Sprite)) return;
    if (o instanceof T.Mesh) o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      materials.add(m);
      const inputs = Object.values((m as T.ShaderMaterial).uniforms ?? {}).map((u) => u?.value);
      for (const v of [...Object.values(m), ...inputs]) if (v instanceof T.Texture) textures.add(v);
    }
  });
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}
