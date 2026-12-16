import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Surface = string | T.Material;
export type Parent = T.Object3D;
export type Point = [number, number, number];
export type Pen = CanvasRenderingContext2D;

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
export const paper = (map: T.Texture) => new T.MeshLambertMaterial({ map, side: T.DoubleSide });
export const luminous = (color: string, map: T.Texture | null = null) => new T.MeshBasicMaterial({ color, map, side: T.DoubleSide });
export function group(p: Parent, x = 0, y = 0, z = 0, name = "") {
  const g = new T.Group();
  p.add(g);
  g.position.set(x, y, z);
  g.name = name;
  return g;
}
export function mesh(p: Parent, m: Surface, geometry: T.BufferGeometry, x: number, y: number, z: number) {
  const mat = typeof m === "string" ? new T.MeshLambertMaterial({ color: m }) : m;
  const obj = new T.Mesh(geometry, mat);
  obj.position.set(x, y, z);
  p.add(obj);
  obj.receiveShadow = true;
  obj.castShadow = !mat.transparent && !(mat instanceof T.MeshBasicMaterial);
  return obj;
}
export function box(p: Parent, m: Surface, x: number, y: number, z: number, w: number, h: number, d: number, r = 0) {
  return mesh(p, m, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), x, y, z);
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
    new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))), Math.max(4, pts.length * 4), r, 7),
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
  return panel(p, new T.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.1, depthWrite: false }), x, y, z, w, h);
}

// Agrupa as peças imóveis por objeto clicável. Uma chamada por grupo de cores,
// sem perder os alvos do raycaster nem juntar as articulações do Cadu.
export function batch(root: Parent) {
  root.updateMatrixWorld(true);
  const buckets = new Map<Parent, T.BufferGeometry[]>();
  const remove: T.Mesh[] = [];
  root.traverse((o) => {
    if (!(o instanceof T.Mesh) || !o.castShadow || !(o.material instanceof T.MeshLambertMaterial) || o.material.map) return;
    let parent = o.parent!;
    while (parent !== root && !parent.name) parent = parent.parent!;
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    geo.deleteAttribute("uv"); // Os lotes de cores sólidas não usam coordenadas de textura.
    geo.applyMatrix4(parent.matrixWorld.clone().invert().multiply(o.matrixWorld));
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) o.material.color.toArray(colors, i);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    if (!buckets.has(parent)) buckets.set(parent, []);
    buckets.get(parent)!.push(geo);
    remove.push(o);
  });
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  for (const [parent, parts] of buckets) {
    mesh(parent, mat, mergeGeometries(parts), 0, 0, 0);
    for (const part of parts) part.dispose();
  }
  remove.forEach((o) => {
    o.removeFromParent();
    o.geometry.dispose();
    (o.material as T.Material).dispose();
  });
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
      if (m.map) textures.add(m.map);
    }
  });
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}
