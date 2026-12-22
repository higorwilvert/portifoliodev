import * as T from "three";
import { box, group, mesh, disk, cylinder, panel, pipe, paper, texture, label, softSpot, type Life, type Parent, type Pen } from "./kit";
import { lit } from "./lit";
import { grain, rand } from "./prints";

const black = "#15151c",
  red = "#cb3024",
  silver = "#e7d9c8";

// Uma só peça extrudada, com perfurações atravessando a face e uma ponte vazada.
export function padel(root: Parent) {
  const r = group(root, 1.241, 1.539, -0.563, "padel");
  r.rotation.z = -0.235;
  r.rotation.y = -0.15;
  const shape = new T.Shape();
  shape.moveTo(0, 0.325);

  shape.bezierCurveTo(0.16, 0.325, 0.213, 0.255, 0.188, 0.108);
  shape.bezierCurveTo(0.171, 0.012, 0.094, -0.065, 0.034, -0.142);
  shape.lineTo(-0.034, -0.142);
  shape.bezierCurveTo(-0.094, -0.065, -0.171, 0.012, -0.188, 0.108);
  shape.bezierCurveTo(-0.213, 0.255, -0.16, 0.325, 0, 0.325);
  for (const s of [-1, 1]) {
    const cut = new T.Path();
    cut.moveTo(0.092 * s, -0.019);
    cut.lineTo(s * 0.017, -0.05);
    cut.lineTo(s * 0.042, -0.081);
    cut.closePath();
    shape.holes.push(cut);
  }
  const cut = new T.Path();
  cut.moveTo(-0.033, -0.094);
  cut.lineTo(0, -0.07);
  cut.lineTo(0.033, -0.094);
  cut.lineTo(0, -0.125);
  cut.closePath();
  shape.holes.push(cut);
  for (let y = -3; y <= 3; y++)
    for (let x = -4; x <= 4; x++) {
      if (Math.abs(x) > 4 - Math.max(0, Math.abs(y) - 1)) continue;
      const h = new T.Path();
      h.absarc(x * 0.035, 0.146 + y * 0.035, 0.0096, 0, Math.PI * 2, true);
      shape.holes.push(h);
    }
  const solid = new T.ExtrudeGeometry(shape, { depth: 0.052, curveSegments: 6, bevelEnabled: false });
  mesh(r, black, solid, 0, 0, -0.026);
  const skin = new T.ShapeGeometry(shape, 6);
  const pos = skin.attributes.position;
  for (let i = 0; i < pos.count; i++) skin.attributes.uv.setXY(i, pos.getX(i) / 0.4 + 0.5, (pos.getY(i) + 0.15) / 0.48);
  const face = texture(600, 720, (c) => {
    c.fillStyle = "#151721";
    c.fillRect(0, 0, 600, 720);
    for (let x = 0; x < 600; x += 14)
      for (let y = 0; y < 720; y += 14) {
        c.fillStyle = "#ffffff0c";
        c.fillRect(x, y, 7, 7);
        c.fillRect(x + 7, y + 7, 7, 7);
      }
    const g = c.createLinearGradient(70, 0, 532, 450);
    ["#77685e", "#fff2d1", "#867d70", "#fcf6e4", "#8b8177"].forEach((v, i) => g.addColorStop(i / 4, v));
    const mark = new Path2D("M62 95H212L300 171L388 95H538L368 257L526 425H382L300 343L218 425H74L232 257Z");
    c.lineJoin = "round";
    c.lineWidth = 13;
    c.strokeStyle = "#cf422e";
    c.stroke(mark);
    c.fillStyle = g;
    c.fill(mark);
    c.strokeStyle = "#fff";
    c.lineWidth = 2;
    c.stroke(mark);
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.font = "italic 900 47px Arial";
    c.fillText("NOX", 300, 68);
    c.fillStyle = "#e34c33";
    c.fillRect(171, 480, 258, 6);
    c.fillStyle = "#ffefda";
    c.font = "bold 22px monospace";
    c.fillText("AT10   /   GENIUS", 300, 525);
    grain(c, 16);
  });
  mesh(r, paper(face, 0.34), skin, 0, 0, 0.0266);
  const edge = shape.getPoints(18).map((p) => new T.Vector3(p.x, p.y, 0.023));
  mesh(r, "#c98456", new T.TubeGeometry(new T.CatmullRomCurve3(edge, true), 72, 0.003, 5, true), 0, 0, 0);
  cylinder(r, black, 0, -0.155, 0, 0.035, 0.045, 0.026, 8);
  cylinder(r, silver, 0, -0.258, 0, 0.025, 0.175, 0.029, 8);
  for (let i = 0; i < 9; i++)
    cylinder(r, i === 0 ? red : "#ab9a88", 0, -0.184 - i * 0.018, 0, 0.026 + i * 0.0005, 0.003, undefined, 8).rotation.z = 0.19;
  cylinder(r, black, 0, -0.35, 0, 0.032, 0.018);
  pipe(r, black, 0.005, [
    [0, -0.351, 0],
    [-0.027, -0.417, 0],
    [-0.022, -0.446, 0],
    [0.012, -0.435, 0],
    [0.01, -0.352, 0],
  ]);
}

function logo(c: Pen, img: HTMLImageElement, x: number, y: number, w: number, white = false) {
  if (!img.naturalWidth) return;
  c.save();
  c.drawImage(img, x, y, w, w * 0.346);
  if (white) {
    c.globalCompositeOperation = "source-in";
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    c.globalCompositeOperation = "destination-over";
    c.fillStyle = "#252429";
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  }
  c.restore();
}
export function mma(root: Parent, img: HTMLImageElement, life: Life) {
  const gloves = group(root, 1.786, 1.55, -0.53, "ufc");
  gloves.rotation.y = -0.19;
  // As luvas balançam penduradas no prego.
  let push = 0, phase = 0;
  life.pokes.ufc = () => ((push = 0.3), (phase = 0));
  life.ticks.push(({ dt }) => {
    if (push < 0.002) return;
    phase += dt * 5.4;
    push *= Math.exp(-dt * 0.75);
    const a = Math.sin(phase) * push;
    gloves.rotation.z = a;
    gloves.position.set(1.786 + Math.sin(a) * 0.344, 1.894 - Math.cos(a) * 0.344, -0.53);
  });
  const leather = lit({ color: "#1d1c21", roughness: 0.46 });
  const brand = paper(
    texture(480, 166, (c) => {
      logo(c, img, 18, 6, 444, true);
    }),
  );
  disk(gloves, "#b47844", 0, 0.344, -0.037, 0.019, 0.071);
  for (const s of [-1, 1]) {
    const g = group(gloves, s * 0.13, s * 0.031, 0.027);
    g.rotation.z = s * 0.21;
    g.rotation.y = -s * 0.22;
    pipe(gloves, black, 0.005, [
      [0, 0.344, 0],
      [s * 0.07, 0.277, 0.013],
      [s * 0.094, 0.188 + s * 0.031, 0.027],
    ]);
    box(g, black, 0, 0.118, 0, 0.178, 0.148, 0.112, 0.031);
    box(g, s === 1 ? "#2c56a1" : red, 0, 0.129, 0.006, 0.189, 0.089, 0.117, 0.021);
    box(g, black, 0, 0.14, 0.063, 0.11, 0.046, 0.01, 0.003);
    label(g, 0, 0.139, 0.069, 0.091, 0.033, "4 OZ • MMA", "#fceacb");
    // Punho, proteção dos nós dos dedos, polegar e quatro alças abertas.
    box(g, leather, 0, -0.004, 0.002, 0.203, 0.193, 0.13, 0.047);
    box(g, leather, 0, -0.05, 0.026, 0.222, 0.108, 0.111, 0.036).rotation.x = 0.17;
    panel(g, brand, 0, -0.048, 0.083, 0.139, 0.048).rotation.x = 0.17;
    for (let k = 0; k < 2; k++) {
      const y = 0.067 + k * 0.011;
      pipe(g, "#766a61", 0.0016, [
        [-0.077, y, 0.059],
        [0, y - 0.006, 0.069],
        [0.077, y, 0.059],
      ]);
    }
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 0.053,
        y = -0.112 + 0.008 * Math.abs(j - 1.5);
      const finger = group(g, x, y, 0);
      finger.rotation.x = -0.73;
      cylinder(finger, "#111017", 0, -0.019, 0.025, 0.021, 0.053, undefined, 14);
      mesh(finger, leather, new T.CylinderGeometry(0.026, 0.024, 0.058, 14, 1, true), 0, -0.018, 0.025);
      const rim = mesh(finger, "#80756d", new T.TorusGeometry(0.021, 0.0035, 5, 14), 0, -0.048, 0.025);
      rim.rotation.x = Math.PI / 2;
    }
    const thumb = group(g, -s * 0.104, 0.01, -0.014);
    thumb.rotation.z = -s * 0.59;
    box(thumb, leather, 0, -0.025, 0, 0.065, 0.098, 0.07, 0.025);
  }
  // Gravura de um octógono visto de cima, na parede lateral.
  const frame = group(root, 2.135, 1.432, -0.207, "fight");
  frame.rotation.y = -Math.PI / 2;
  box(frame, black, 0, 0, 0, 0.717, 0.977, 0.042, 0.006);
  box(frame, "#b18b60", 0, 0, 0.022, 0.658, 0.921, 0.009);
  const poster = texture(540, 750, (c) => {
    c.fillStyle = "#13151b";
    c.fillRect(0, 0, 540, 750);
    for (let i = 0; i < 8000; i++) {
      c.fillStyle = rand() < 0.5 ? "#ebe1ce24" : "#c84c3b4f";
      c.fillRect(rand() * 540, 260 + rand() * 372, rand() * 4, rand() * 5);
    }
    logo(c, img, 82, 43, 376);
    c.textAlign = "center";
    c.fillStyle = "#f6ead8";
    c.font = "italic 900 65px Impact, Arial";
    c.fillText("FIGHT NIGHT", 270, 249, 445);
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = ((j + 0.5) * Math.PI) / 4,
          b = 211 - i * 8;
        c.lineTo(270 + b * Math.cos(a), 430 + 8 * i + 0.53 * b * Math.sin(a));
      }
      c.closePath();
      c.strokeStyle = i % 2 ? "#ff4831" : "#eee0c6";
      c.lineWidth = i === 0 ? 7 : 2;
      c.stroke();
      if (i === 6) {
        c.fillStyle = "#c42520";
        c.fill();
        c.fillStyle = "#21191a";
        c.font = "italic 900 60px Impact, Arial";
        c.fillText("MMA", 270, 500);
      }
    }
    c.fillStyle = "#e9dec6";
    c.font = "bold 19px monospace";
    c.fillText("ULTIMATE FIGHTING CHAMPIONSHIP", 270, 681);
    c.fillStyle = "#d5241a";
    c.fillRect(77, 704, 386, 6);
    grain(c, 29);
  });
  panel(frame, paper(poster), 0, 0, 0.028, 0.637, 0.9);
  panel(frame, softSpot("#ffb778", 0.24, true), 0, 0.43, 0.035, 0.78, 0.63);
}
