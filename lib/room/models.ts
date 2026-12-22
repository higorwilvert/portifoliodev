import * as T from "three";

// Malhas esculpidas por scripts/cadu.mjs, na mesma ordem em que foram gravadas.
const names = ["body", "head", "tongue", "ear", "nose", "tail", "racer"] as const;
export type Models = Record<(typeof names)[number], T.BufferGeometry>;

export async function loadModels(): Promise<Models> {
  const response = await fetch("/room/cadu.bin");
  if (!response.ok) throw new Error("cadu.bin " + response.status);
  const file = new Uint8Array(await new Response(response.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  let at = 0;
  // Desfaz o `steps` do script: soma as diferenças, eixo por eixo.
  function read(n: number, axes: number, bits: 8 | 16) {
    const out = new Int32Array(n), from = at;
    at += (n * bits) / 8;
    for (let k = 0, j = from; k < axes; k++)
      for (let i = k, v = 0; i < n; i += axes, j++) {
        const z = file[j] | (bits === 16 ? file[j + n] << 8 : 0);
        out[i] = v += (z >> 1) ^ -(z & 1);
      }
    return out;
  }
  return Object.fromEntries(
    names.map((name) => {
      const count = file[at] | (file[at + 1] << 8), faces = file[at + 2] | (file[at + 3] << 8);
      at += 4;
      const geometry = new T.BufferGeometry();
      const position = read(count * 3, 3, 16), index = read(faces * 3, 1, 16), normal = read(count * 3, 3, 8), color = read(count * 3, 3, 8);
      geometry.setAttribute("position", new T.BufferAttribute(Float32Array.from(position, (v) => ((v << 16) >> 16) / 30000), 3));
      geometry.setAttribute("normal", new T.BufferAttribute(Float32Array.from(normal, (v) => ((v << 24) >> 24) / 127), 3));
      geometry.setAttribute("color", new T.BufferAttribute(Float32Array.from(color, (v) => ((v & 255) / 255) ** 2.2), 3));
      geometry.setIndex(new T.BufferAttribute(Uint16Array.from(index), 1));
      return [name, geometry];
    }),
  ) as Models;
}
