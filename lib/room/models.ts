import * as T from "three";

// Malhas esculpidas por scripts/cadu.mjs, na mesma ordem em que foram gravadas.
const names = ["body", "head", "tongue", "ear", "nose", "tail", "racer"] as const;
export type Models = Record<(typeof names)[number], T.BufferGeometry>;

export async function loadModels(): Promise<Models> {
  const response = await fetch("/room/cadu.bin");
  if (!response.ok) throw new Error("cadu.bin " + response.status);
  const file = await response.arrayBuffer();
  let at = 0;
  return Object.fromEntries(
    names.map((name) => {
      const [count, faces] = new Uint32Array(file, at, 2);
      const position = new Int16Array(file, at + 8, count * 3);
      const index = new Uint16Array(file, position.byteOffset + position.byteLength, faces);
      const normal = new Int8Array(file, index.byteOffset + index.byteLength, count * 3);
      const color = new Uint8Array(file, normal.byteOffset + normal.byteLength, count * 3);
      at = Math.ceil((color.byteOffset + color.byteLength) / 4) * 4;
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.BufferAttribute(Float32Array.from(position, (v) => v / 30000), 3));
      geometry.setAttribute("normal", new T.BufferAttribute(Float32Array.from(normal, (v) => v / 127), 3));
      geometry.setAttribute("color", new T.BufferAttribute(Float32Array.from(color, (v) => (v / 255) ** 2.2), 3));
      geometry.setIndex(new T.BufferAttribute(index, 1));
      return [name, geometry];
    }),
  ) as Models;
}
