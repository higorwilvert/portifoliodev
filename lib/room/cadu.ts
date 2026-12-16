import * as T from "three";
import { group, ball, cylinder, mesh, pipe, contact, Parent, Point, label, disk } from "./kit";

const white = "#fffbf2",
  pearl = "#f4ede3",
  ink = "#231b23";

// Cada seção define a posição, a largura, a profundidade e o deslocamento do centro.
// Interpolar os perfis mantém a testa e o focinho contínuos, mesmo vistos de lado.
function sculpt(parent: Parent, color: string, rows: [number, number, number, number][], forward = false, steps = 24) {
  const path = new T.CatmullRomCurve3(
    rows.map(([u, w, , c]) => new T.Vector3(u, w, c)),
    false,
    "catmullrom",
  );
  const depth = new T.CatmullRomCurve3(
    rows.map(([u, , d]) => new T.Vector3(u, d, 0)),
    false,
    "catmullrom",
  );
  const vertices: number[] = [],
    indices: number[] = [];
  const count = (rows.length - 1) * 3;
  for (let i = 0; i <= count; i++) {
    const { x: u, y: w, z: c } = path.getPoint(i / count),
      d = depth.getPoint(i / count).y;
    for (let j = 0; j < steps; j++) {
      const a = (j * 2 * Math.PI) / steps,
        x = w * Math.sin(a),
        r = d * Math.cos(a);
      if (forward) vertices.push(x, c - r, u);
      else vertices.push(x, u, c + r);
      if (i === count) continue;
      const k = i * steps + j,
        l = i * steps + ((j + 1) % steps);
      indices.push(k, l, k + steps, l, l + steps, k + steps);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(parent, color, geo, 0, 0, 0);
}

function face(head: Parent) {
  sculpt(
    head,
    white,
    [
      [-0.147, 0, 0, 0.012],
      [-0.119, 0.105, 0.122, 0.003],
      [-0.032, 0.169, 0.173, 0],
      [0.06, 0.169, 0.174, 0.004],
      [0.132, 0.147, 0.138, 0.01],
      [0.193, 0.129, 0.107, 0.006],
      [0.255, 0.114, 0.083, -0.012],
      [0.303, 0.092, 0.062, -0.025],
      [0.324, 0.051, 0.041, -0.028],
      [0.332, 0, 0, -0.026],
    ],
    true,
    44,
  );
  const gloss = new T.MeshPhongMaterial({ color: "#201a20", specular: "#4a4148", shininess: 19 });
  for (const s of [-1, 1]) {
    const ear = group(head, 0.107 * s, 0.102, -0.022);
    ear.rotation.z = -s * 0.27;
    ear.rotation.x = -0.07;
    sculpt(ear, pearl, [
      [-0.044, 0, 0, 0],
      [0.02, 0.071, 0.047, 0],
      [0.089, 0.064, 0.035, 0.006],
      [0.163, 0.035, 0.021, 0.014],
      [0.219, 0.009, 0.009, 0.021],
      [0.224, 0, 0, 0.021],
    ]);
    sculpt(ear, "#efaaa3", [
      [0.023, 0, 0, 0.045],
      [0.052, 0.042, 0.012, 0.043],
      [0.095, 0.047, 0.012, 0.038],
      [0.161, 0.025, 0.008, 0.033],
      [0.202, 0, 0, 0.031],
    ]);
    pipe(ear, "#ca807d", 0.004, [
      [0.034 * s, 0.061, 0.051],
      [0.027 * s, 0.11, 0.045],
      [0.006 * s, 0.158, 0.041],
    ]);
    const eye = group(head, s * 0.102, 0.042, 0.216);
    eye.rotation.y = s * 0.64;
    eye.rotation.z = s * 0.24;
    ball(eye, "#c59588", 0, 0, 0, 0.034, 0.024, 0.011);
    ball(eye, gloss, 0, 0, 0.006, 0.031, 0.023, 0.014);
    ball(eye, "#0e0e17", -s * 0.006, 0.001, 0.016, 0.018, 0.017, 0.008);
    ball(eye, "#ffffff", -s * 0.011, 0.009, 0.023, 0.005);
    ball(eye, "#ecdbc3", s * 0.007, -0.006, 0.023, 0.0023);
    for (let j = 0; j < 3; j++) ball(head, "#be9f91", s * (0.064 + 0.01 * j), -0.052 + 0.006 * (j % 2), 0.312 - 0.011 * j, 0.0025);
  }
  // A curva escura nos cantos acompanha o sorriso da foto.
  sculpt(
    head,
    pearl,
    [
      [0.085, 0, 0, -0.085],
      [0.15, 0.102, 0.052, -0.105],
      [0.222, 0.08, 0.04, -0.134],
      [0.265, 0, 0, -0.142],
    ],
    true,
  );
  sculpt(
    head,
    "#42212b",
    [
      [0.102, 0, 0, -0.055],
      [0.166, 0.105, 0.029, -0.078],
      [0.227, 0.098, 0.053, -0.095],
      [0.265, 0.073, 0.05, -0.113],
      [0.29, 0, 0, -0.118],
    ],
    true,
  );
  for (const s of [-1, 1]) {
    const smile: Point[] = [
      [0.128 * s, -0.058, 0.151],
      [0.116 * s, -0.071, 0.184],
      [0.099 * s, -0.085, 0.222],
      [0.067 * s, -0.098, 0.269],
      [0, -0.102, 0.281],
    ];
    pipe(head, "#452533", 0.006, smile);
  }
  sculpt(
    head,
    "#fa8392",
    [
      [0.221, 0, 0, -0.122],
      [0.265, 0.051, 0.02, -0.131],
      [0.315, 0.058, 0.02, -0.146],
      [0.347, 0.049, 0.019, -0.169],
      [0.363, 0, 0, -0.176],
    ],
    true,
  );
  pipe(head, "#c65368", 0.002, [
    [0, -0.113, 0.273],
    [0, -0.128, 0.315],
    [0, -0.15, 0.345],
  ]);
  const nose = ball(head, gloss, 0, -0.023, 0.324, 0.061, 0.042, 0.034, 32);
  const v = nose.geometry.attributes.position;
  for (let i = 0; i < v.count; i++) v.setX(i, v.getX(i) * (1 + 0.28 * v.getY(i)));
  nose.geometry.computeVertexNormals();
  for (const s of [-1, 1]) ball(head, "#070710", 0.028 * s, -0.023, 0.353, 0.012, 0.009, 0.007).rotation.z = s * 0.4;
  pipe(head, "#4b3939", 0.002, [
    [0, -0.05, 0.343],
    [0, -0.067, 0.32],
    [0, -0.084, 0.303],
  ]);
}

export function cadu(root: Parent) {
  const dog = group(root, 1.773, 0, 0.488, "dog");
  dog.rotation.y = -0.99;
  contact(dog, 0, 0.004, 0, 1.18, 1.07);
  ball(dog, "#234451", 0, 0.069, 0, 0.415, 0.067, 0.376, 40);
  ball(dog, "#47757c", 0, 0.095, 0, 0.403, 0.05, 0.363, 40);
  const seam = mesh(dog, "#bc9863", new T.TorusGeometry(0.391, 0.005, 6, 64), 0, 0.105, 0);
  seam.rotation.x = Math.PI / 2;
  seam.scale.y = 0.893;
  contact(dog, 0, 0.145, 0, 0.72, 0.65);
  sculpt(
    dog,
    white,
    [
      [0.126, 0, 0, -0.06],
      [0.176, 0.183, 0.18, -0.06],
      [0.28, 0.201, 0.215, -0.056],
      [0.422, 0.205, 0.197, 0.003],
      [0.517, 0.173, 0.149, 0.032],
      [0.595, 0.137, 0.122, 0.061],
      [0.688, 0.129, 0.134, 0.074],
      [0.735, 0, 0, 0.08],
    ],
    false,
    32,
  );
  pipe(dog, pearl, 0.024, [
    [0.124, 0.25, -0.151],
    [0.292, 0.169, -0.132],
    [0.33, 0.143, -0.03],
    [0.32, 0.149, 0.085],
  ]);
  for (const s of [-1, 1]) {
    ball(dog, pearl, s * 0.18, 0.276, -0.046, 0.091, 0.14, 0.146).rotation.x = 0.51;
    ball(dog, pearl, s * 0.209, 0.185, 0.079, 0.064, 0.05, 0.117).rotation.y = s * 0.25;
    const leg = group(dog, s * 0.113, 0, 0);
    sculpt(leg, white, [
      [0.158, 0, 0, 0.209],
      [0.175, 0.067, 0.088, 0.218],
      [0.204, 0.061, 0.075, 0.212],
      [0.24, 0.047, 0.047, 0.177],
      [0.319, 0.052, 0.052, 0.16],
      [0.417, 0.074, 0.085, 0.099],
      [0.48, 0.064, 0.082, 0.074],
      [0.52, 0, 0, 0.048],
    ]);
    for (let j = -1; j <= 1; j++) ball(leg, pearl, j * 0.033, 0.172, 0.264 - Math.abs(j) * 0.012, 0.031, 0.031, 0.048, 12);
  }
  cylinder(dog, "#a93228", 0, 0.585, 0.062, 0.146, 0.054, 0.154, 36);
  for (const y of [0.563, 0.607]) cylinder(dog, "#df7650", 0, y, 0.062, y > 0.58 ? 0.148 : 0.155, 0.004, undefined, 36);
  disk(dog, "#c0853a", 0, 0.54, 0.221, 0.038, 0.014);
  disk(dog, "#f6be5b", 0, 0.54, 0.23, 0.033, 0.005);
  label(dog, 0, 0.537, 0.234, 0.052, 0.018, "CADU", "#634025");
  const head = group(dog, 0, 0.755, 0.089, "head");
  head.rotation.x = -0.297;
  face(head);
  return head;
}
