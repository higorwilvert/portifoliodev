import * as T from "three";
import { box, ball, group, mesh, cylinder, disk, panel, contact, pipe, paper, texture, label, luminous, softSpot, Parent } from "./kit";
import { desktop, oak, grain } from "./prints";

const ivory = "#e3d4b2",
  shade = "#aba088",
  line = "#51493e",
  key = "#ece2c7",
  dark = "#282631";
function crt(p: Parent) {
  const pc = group(p, 0, 1.098, 0, "pc");
  cylinder(pc, shade, 0, -0.329, -0.222, 0.201, 0.061, 0.226);
  cylinder(pc, ivory, 0, -0.295, -0.222, 0.182, 0.035, 0.197);
  box(pc, shade, 0, -0.26, -0.211, 0.344, 0.075, 0.264, 0.023);
  box(pc, ivory, 0, 0.002, -0.304, 0.52, 0.473, 0.422, 0.047);
  box(pc, shade, 0, 0, -0.127, 0.611, 0.525, 0.133, 0.031);
  box(pc, ivory, 0, 0, -0.074, 0.622, 0.534, 0.144, 0.032);
  // Moldura em camadas, rebaixo e superfície convexa.
  box(pc, ivory, 0, 0.014, -0.008, 0.575, 0.443, 0.039, 0.019);
  box(pc, shade, 0, 0.014, 0.004, 0.545, 0.414, 0.033, 0.016);
  box(pc, line, 0, 0.014, 0.012, 0.52, 0.397, 0.024, 0.012);
  box(pc, "#14171d", 0, 0.014, 0.02, 0.509, 0.387, 0.017, 0.008);
  const glass = new T.PlaneGeometry(0.496, 0.374, 48, 36);
  const attr = glass.attributes.position;
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i) / 0.248,
      y = attr.getY(i) / 0.187;
    attr.setXYZ(i, x * (0.248 - 0.008 * y ** 6), y * (0.187 - 0.007 * x ** 6), 0.022 * (1 - (x * x + y * y) / 2));
  }
  mesh(pc, luminous("#fff", desktop()), glass, 0, 0.014, 0.029);
  for (let i = 0; i < 23; i++) {
    box(pc, line, (i - 11) * 0.015, 0.239, -0.317, 0.006, 0.002, 0.19);
    for (const side of [-1, 1]) box(pc, line, 0.261 * side, 0.007, -0.17 - i * 0.012, 0.003, 0.237, 0.004);
  }
  label(pc, -0.197, -0.22, 0.001, 0.127, 0.03, "WILVERT", "#524635", "italic 900 52px Arial");
  box(pc, shade, 0.056, -0.218, 0, 0.146, 0.028, 0.009, 0.003);
  for (let i = 0; i < 4; i++) box(pc, ivory, 0.006 + 0.033 * i, -0.218, 0.006, 0.024, 0.017, 0.014, 0.004);
  disk(pc, line, 0.238, -0.216, 0, 0.025);
  disk(pc, ivory, 0.238, -0.216, 0.008, 0.021, 0.014);
  disk(pc, luminous("#a5ff56"), 0.185, -0.216, 0.004, 0.005);
  panel(pc, softSpot("#b6ff35", 0.6, true), 0.185, -0.216, 0.011, 0.063, 0.063);
  for (const side of [-1, 1]) {
    const g = group(pc, side * 0.407, -0.188, -0.11);
    g.rotation.y = -side * 0.18;
    box(g, ivory, 0, 0, 0, 0.124, 0.33, 0.17, 0.016);
    box(g, shade, 0, 0.019, 0.085, 0.11, 0.256, 0.009, 0.004);
    const cloth = texture(116, 264, (c) => {
      c.fillStyle = "#6c6358";
      c.fillRect(0, 0, 116, 264);
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        c.arc(58, i ? 176 : 59, i ? 49 : 28, 0, 7);
        c.fillStyle = "#252329";
        c.fill();
      }
      c.fillStyle = "#a79c89";
      for (let x = 0; x < 116; x += 4) for (let y = 0; y < 264; y += 4) c.fillRect(x, y, 3, 3);
    });
    panel(g, paper(cloth), 0, 0.019, 0.09, 0.105, 0.25);
    disk(g, line, 0, -0.13, 0.084, 0.016);
    disk(g, ivory, 0, -0.13, 0.092, 0.012);
  }
  const tower = group(pc, 0.66, -0.061, -0.213);
  box(tower, ivory, 0, 0, 0, 0.284, 0.586, 0.494, 0.016);
  box(tower, shade, 0, 0, 0.23, 0.29, 0.582, 0.04, 0.009);
  box(tower, ivory, 0, 0, 0.25, 0.289, 0.579, 0.042, 0.008);
  for (let i = 0; i < 3; i++) {
    const y = 0.216 - i * 0.063;
    box(tower, line, 0, y, 0.273, 0.248, 0.062, 0.006);
    box(tower, i ? ivory : "#d8ccac", 0, y, 0.277, 0.245, 0.059, 0.005);
  }
  box(tower, shade, 0, 0.222, 0.281, 0.224, 0.032, 0.004);
  box(tower, ivory, 0, 0.223, 0.284, 0.215, 0.027, 0.003);
  label(tower, -0.071, 0.222, 0.286, 0.049, 0.014, "CD-ROM");
  box(tower, line, 0.092, 0.194, 0.282, 0.026, 0.008, 0.007);
  box(tower, "#232027", 0, 0.02, 0.274, 0.154, 0.016, 0.006);
  box(tower, shade, 0.059, -0.005, 0.277, 0.03, 0.011, 0.009);
  box(tower, shade, 0, -0.074, 0.273, 0.252, 0.059, 0.004);
  disk(tower, line, 0.092, -0.074, 0.28, 0.023);
  disk(tower, ivory, 0.092, -0.074, 0.289, 0.019);
  for (let i = 0; i < 2; i++) disk(tower, luminous(i ? "#ffc654" : "#9bea4f"), -0.099 + i * 0.03, -0.074, 0.276, 0.006);
  box(tower, "#1a539b", -0.094, -0.16, 0.273, 0.051, 0.061, 0.004);
  label(tower, -0.094, -0.155, 0.276, 0.043, 0.025, "intel", "#fff", "italic bold 51px Arial");
  for (let i = 0; i < 10; i++) box(tower, line, 0.043, -0.131 - 0.013 * i, 0.272, 0.153, 0.005, 0.002);
  // Lembrete colado no canto.
  const memo = group(tower, -0.053, 0.083, 0.29);
  memo.rotation.z = -0.116;
  box(memo, "#ffe365", 0, 0, 0, 0.156, 0.128, 0.002);
  label(memo, 0, 0.026, 0.002, 0.13, 0.031, "dar comida", "#442c2e", "italic 56px cursive");
  label(memo, 0, -0.018, 0.002, 0.12, 0.036, "pro Cadu!", "#442c2e", "italic 56px cursive");
}

function keyboard(p: Parent) {
  const kb = group(p, -0.048, 0.775, 0.369, "pc");
  kb.rotation.x = 0.095;
  kb.rotation.y = -0.022;
  box(kb, ivory, 0, 0, 0, 0.746, 0.043, 0.254, 0.011);
  box(kb, line, 0.002, 0.022, 0, 0.723, 0.002, 0.223, 0.001);
  const rows = [
    "Esc   F1 F2 F3 F4   F5 F6 F7 F8   F9 F10 F11 F12    Pr Sc Ps    - + * /",
    "~ 1 2 3 4 5 6 7 8 9 0 - = ←",
    "Tab Q W E R T Y U I O P ´ [",
    "Caps A S D F G H J K L Ç ] Enter",
    "Shift Z X C V B N M , . ; Shift",
    "Ctrl ❖ Alt _ Alt ❖ Ctrl",
  ];
  for (let i = 0; i < 6; i++) {
    let x = -0.351;
    const z = i === 0 ? -0.097 : -0.047 + 0.033 * (i - 1);
    const keys = i === 0 ? rows[i].replaceAll("    ", "   ").split(" ") : rows[i].split(" ");
    const draw = (val: string, w: number) => {
      box(kb, val.length >= 2 || i === 0 ? shade : key, x + w / 2, 0.028, z, w - 0.002, 0.024, 0.031, 0.004);
      x += w;
    };
    if (i === 0) {
      for (const v of keys) {
        if (!v) x += 0.009;
        else draw(v, 0.028);
      }
    } else {
      for (const v of keys) draw(v, v === "_" ? 0.217 : v === "Shift" ? 0.083 : v === "←" ? 0.065 : v.length > 1 ? 0.05 : 0.033);
      x = 0.159;
      if (i <= 2 || i >= 4) {
        for (let j = 0; j < 3; j++) {
          if (i === 4 && j !== 1) x += 0.03;
          else draw("fn", 0.03);
        }
      }
      x = 0.26;
      for (let j = 0; j < 4; j++) draw("1", 0.026);
    }
  }
  const legends = texture(1480, 508, (c) => {
    c.fillStyle = "#494235";
    c.font = "bold 19px Arial";
    c.textAlign = "center";
    for (let i = 0; i < 6; i++) {
      let x = -0.351;
      for (const v of rows[i].replaceAll("    ", "   ").split(" ")) {
        if (!v) {
          x += 0.009;
          continue;
        }
        const w = !i ? 0.028 : v === "_" ? 0.217 : v === "Shift" ? 0.083 : v === "←" ? 0.065 : v.length > 1 ? 0.05 : 0.033;
        if (v !== "_") c.fillText(v, (x + w / 2 + 0.373) * 1984, i ? 166 + (i - 1) * 66 : 68, w * 1550);
        x += w;
      }
    }
  });
  panel(kb, new T.MeshBasicMaterial({ map: legends, transparent: true, depthWrite: false }), 0, 0.041, 0, 0.746, 0.254).rotation.x =
    -Math.PI / 2;
  pipe(p, shade, 0.006, [
    [-0.16, 0.777, 0.275],
    [-0.205, 0.751, 0.125],
    [-0.266, 0.748, -0.14],
    [-0.122, 0.78, -0.48],
  ]);
  const pad = group(p, 0.54, 0.743, 0.335, "pc");
  box(pad, "#131b31", 0, 0, 0, 0.35, 0.006, 0.344, 0.003);
  const mat = texture(512, 512, (c) => {
    c.fillStyle = "#203354";
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "#8eadbb";
    c.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.ellipse(270, 245, 195, 52 + i * 16, -0.6 + i * 0.06, 0, 7);
      c.stroke();
    }
    c.fillStyle = "#cee7ef";
    c.font = "italic bold 24px Arial";
    c.fillText("internet  •  56k", 322, 478);
    grain(c, 22);
  });
  panel(pad, paper(mat), 0, 0.004, 0, 0.341, 0.336).rotation.x = -Math.PI / 2;
  const mouse = group(pad, 0, 0.009, 0.012);
  mouse.rotation.y = -0.12;
  ball(mouse, shade, 0, 0.017, 0, 0.063, 0.024, 0.097);
  ball(mouse, ivory, 0, 0.028, 0, 0.063, 0.039, 0.098);
  pipe(mouse, line, 0.0018, [
    [0, 0.033, -0.098],
    [0, 0.058, -0.061],
    [0, 0.065, -0.024],
  ]);
  pipe(mouse, line, 0.0018, [
    [-0.06, 0.033, -0.024],
    [-0.04, 0.056, -0.024],
    [0, 0.065, -0.024],
    [0.04, 0.056, -0.024],
    [0.06, 0.033, -0.024],
  ]);
  contact(pad, 0, 0.004, 0, 0.215, 0.285);
  pipe(p, shade, 0.005, [
    [0.55, 0.78, 0.267],
    [0.54, 0.757, 0.128],
    [0.425, 0.754, 0.079],
    [0.51, 0.752, -0.18],
    [0.58, 0.764, -0.37],
  ]);
}

function lamp(p: Parent) {
  const lamp = group(p, -1.02, 0.74, -0.145, "lamp");
  cylinder(lamp, dark, 0, 0.023, 0, 0.139, 0.046, 0.15);
  cylinder(lamp, "#ac7642", 0, 0.049, 0, 0.085, 0.012);
  for (const z of [-0.026, 0.026]) {
    pipe(lamp, dark, 0.013, [
      [0, 0.052, z],
      [-0.114, 0.395, z],
    ]);
    pipe(lamp, dark, 0.013, [
      [-0.114, 0.395, z],
      [0.182, 0.644, z],
    ]);
  }
  for (const [x, y] of [
    [0, 0.073],
    [-0.114, 0.395],
    [0.182, 0.644],
  ]) {
    disk(lamp, dark, x, y, 0, 0.037, 0.082);
    disk(lamp, "#c99957", x, y, 0.043, 0.016);
  }
  const shade = group(lamp, 0.209, 0.595, 0);
  shade.rotation.z = 0.46;
  cylinder(shade, dark, 0, 0.037, 0, 0.058, 0.097);
  const hood = new T.MeshPhongMaterial({ color: "#28303a", specular: "#c79f67", shininess: 50 });
  mesh(shade, hood, new T.CylinderGeometry(0.065, 0.158, 0.148, 32, 1, true), 0, -0.085, 0);
  cylinder(shade, "#af7546", 0, -0.16, 0, 0.16, 0.009);
  const inside = luminous("#ffeb9d"),
    bulb = luminous("#ffffd1");
  cylinder(shade, inside, 0, -0.166, 0, 0.156, 0.004);
  ball(shade, bulb, 0, -0.169, 0, 0.053, 0.038, 0.053);
  const glow = new T.Sprite(softSprite());
  glow.position.set(0, -0.2, 0.038);
  glow.scale.setScalar(0.58);
  shade.add(glow);
  return (on: boolean) => {
    glow.visible = on;
    inside.color.set(on ? "#ffeb9d" : "#61493b");
    bulb.color.set(on ? "#ffffd1" : "#acacb7");
  };
}
function softSprite() {
  const spot = softSpot("#ff9338", 0.36, true);
  return new T.SpriteMaterial({
    map: spot.map,
    color: spot.color,
    opacity: spot.opacity,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
}

function miniCar(p: Parent) {
  const car = group(p, 0.969, 0.772, 0.255, "racing");
  car.rotation.y = 0.32;
  box(car, dark, 0, -0.018, 0, 0.387, 0.027, 0.193, 0.009);
  const red = "#e32c24";
  box(car, red, 0.018, 0.027, 0, 0.246, 0.045, 0.069, 0.013);
  box(car, red, 0.032, 0.03, 0, 0.104, 0.036, 0.115, 0.01);
  box(car, red, -0.09, 0.029, 0, 0.161, 0.025, 0.028, 0.009);
  box(car, red, -0.156, 0.016, 0, 0.045, 0.01, 0.131);
  box(car, red, 0.147, 0.052, 0, 0.008, 0.076, 0.014);
  box(car, red, 0.149, 0.091, 0, 0.049, 0.009, 0.119);
  ball(car, red, 0.058, 0.055, 0, 0.061, 0.032, 0.025);
  ball(car, "#ffcb3c", -0.006, 0.058, 0, 0.018);
  for (const x of [-0.102, 0.108])
    for (const sign of [-1, 1]) {
      disk(car, "#14151c", x, 0.034, sign * 0.057, 0.035, 0.035);
      disk(car, "#8e9291", x, 0.034, sign * 0.076, 0.018, 0.004);
      disk(car, "#221b20", x, 0.034, sign * 0.079, 0.012, 0.005);
    }
}

// As sombras dos objetos fixos usam uma única textura, sem luzes extras a cada quadro.
function deskShadows(root: Parent) {
  const map = texture(1024, 512, (c) => {
    const shadow = (x: number, z: number, w: number, d: number, rotation = 0, round = false) => {
      c.save();
      // Desenha só a sombra projetada, com a forma original fora do canvas.
      c.translate(512 + x * 400 - 2048, 256 + (z + 0.026) * 420);
      c.rotate(-rotation);
      c.beginPath();
      if (round) c.ellipse(0, 0, w * 200, d * 210, 0, 0, 2 * Math.PI);
      else c.roundRect(-w * 200, -d * 210, w * 400, d * 420, 5);
      for (const blur of [9, 36]) {
        c.shadowColor = blur === 9 ? "#100914c9" : "#210b14b0";
        c.shadowOffsetX = 2048 + blur / 3;
        c.shadowOffsetY = blur / 8;
        c.shadowBlur = blur;
        c.fill();
      }
      c.restore();
    };
    shadow(0, -0.222, 0.47, 0.47, 0, true);
    for (const s of [-1, 1]) shadow(0.407 * s, -0.11, 0.133, 0.18, -s * 0.18);
    shadow(0.66, -0.201, 0.303, 0.536);
    shadow(-0.048, 0.369, 0.758, 0.26, -0.022);
    shadow(0.54, 0.335, 0.355, 0.35);
    shadow(-1.02, -0.145, 0.309, 0.309, 0, true);
    shadow(0.969, 0.255, 0.393, 0.201, 0.32);
    shadow(-0.611, 0.147, 0.21, 0.059, 0.27);
    shadow(-0.968, 0.309, 0.166, 0.166, 0, true);
    shadow(-0.72, 0.417, 0.161, 0.165, -0.18);
  });
  panel(root, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), 0, 0.741, -0.026, 2.54, 1.213).rotation.x =
    -Math.PI / 2;
}

export function setup(root: Parent, photo: HTMLImageElement) {
  const wood = paper(oak());
  box(root, wood, 0, 0.7, -0.026, 2.56, 0.08, 1.231, 0.019);
  box(root, "#472923", 0, 0.642, 0.509, 2.48, 0.108, 0.084, 0.01);
  for (const side of [-1, 1]) {
    const cabinet = group(root, side * 0.973, 0.325, 0.061);
    box(cabinet, wood, 0, 0, 0, 0.535, 0.65, 0.963);
    for (let i = 0; i < 3; i++) {
      box(cabinet, wood, 0, 0.205 - i * 0.21, 0.5, 0.505, 0.19, 0.046, 0.009);
      box(cabinet, dark, 0, 0.243 - i * 0.21, 0.536, 0.164, 0.018, 0.043, 0.005);
    }
  }
  deskShadows(root);
  crt(root);
  keyboard(root);
  const switchLamp = lamp(root);
  miniCar(root);
  const pol = group(root, -0.611, 0.869, 0.134, "photo");
  pol.rotation.set(-0.26, 0.27, 0.058);
  box(pol, "#fff3da", 0, 0, 0, 0.204, 0.259, 0.006);
  const picture = texture(384, 401, (c) => {
    if (photo.naturalWidth) c.drawImage(photo, 0, 0, 600, 626, 0, 0, 384, 401);
  });
  panel(pol, luminous("#ffeac8", picture), 0, 0.018, 0.0035, 0.181, 0.189);
  label(pol, 0, -0.099, 0.004, 0.14, 0.039, "Cadu  ♡", "#2c3245", "italic 60px cursive");
  box(pol, shade, 0, -0.023, -0.067, 0.033, 0.209, 0.012).rotation.x = 0.49;
  const mug = group(root, -0.968, 0.74, 0.309);
  cylinder(mug, "#1f4a59", 0, 0.093, 0, 0.084, 0.186, 0.078);
  cylinder(mug, "#f8ddb0", 0, 0.187, 0, 0.084, 0.006);
  cylinder(mug, "#2b1812", 0, 0.191, 0, 0.075, 0.003);
  pipe(mug, "#1f4a59", 0.014, [
    [-0.071, 0.148, 0],
    [-0.14, 0.142, 0],
    [-0.144, 0.074, 0],
    [-0.069, 0.045, 0],
  ]);
  label(mug, 0, 0.092, 0.085, 0.116, 0.05, "</>", "#fff2cc", "bold 60px monospace");
  for (let i = 0; i < 3; i++) {
    const diskette = group(root, -0.72 + i * 0.02, 0.748 + i * 0.011, 0.417, "music");
    diskette.rotation.y = i * 0.23 - 0.18;
    box(diskette, ["#262337", "#416499", "#ad4138"][i], 0, 0, 0, 0.154, 0.011, 0.16, 0.004);
    box(diskette, "#f2daaa", 0, 0.006, 0.029, 0.114, 0.001, 0.076);
    box(diskette, "#94918e", 0, 0.006, -0.055, 0.083, 0.001, 0.047);
    box(diskette, line, 0.018, 0.007, -0.055, 0.014, 0.001, 0.035);
    label(diskette, 0, 0.007, 0.031, 0.098, 0.032, "mix  01", "#292534", "italic 52px cursive").rotation.x = -Math.PI / 2;
  }
  return switchLamp;
}
