import * as T from "three";
import { box, ball, group, mesh, cylinder, disk, panel, contact, pipe, paper, solid, texture, label, luminous, softSpot, type Life, type Parent } from "./kit";
import type { Models } from "./models";
import { desktop, oak, grain, pointer } from "./prints";

const ivory = "#e3d4b2",
  shade = "#aba088",
  line = "#51493e",
  key = "#ece2c7",
  dark = "#282631";
function crt(p: Parent, life: Life) {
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
  // Vidro de verdade na frente do fósforo: a tela acende e ainda reflete o quarto.
  const screen = desktop();
  const tube = new T.MeshStandardMaterial({ color: "#04070a", roughness: 0.13, emissive: "#ffffff", emissiveMap: screen.map, envMapIntensity: 0.8 });
  const scan = { value: 0 };
  tube.onBeforeCompile = (s) => {
    s.uniforms.scan = scan;
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float scan;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
float roll = fract(vEmissiveMapUv.y + scan*.11);
totalEmissiveRadiance *= .97 + .02*sin(scan*47.) + .13*smoothstep(.0,.05,roll)*smoothstep(.16,.05,roll);`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular *= 0.;"); // sem o ponto de luz estourado no meio
  };
  mesh(pc, tube, glass, 0, 0.014, 0.029).name = "glass";
  // A setinha da tela acompanha o mouse de quem está visitando.
  const arrow = panel(pc, new T.MeshBasicMaterial({ map: pointer(), transparent: true, depthWrite: false }), 0, 0, 0, 0.03, 0.045);
  const home = new T.Vector2(0.606, 0.334), aim = home.clone(), at = home.clone();
  life.ticks.push(({ t, dt }) => {
    scan.value = t;
    tube.emissiveIntensity = 1.12;
    at.lerp(aim, dt ? 1 - Math.exp(-dt * 16) : 1);
    const x = at.x * 2 - 1, y = at.y * 2 - 1;
    arrow.position.set(x * 0.248 + 0.011, 0.014 + y * 0.187 - 0.017, 0.0305 + 0.022 * (1 - (x * x + y * y) / 2));
    screen.refresh();
  });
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
  return (uv: T.Vector2 | null) => void aim.copy(uv ?? home);
}

function keyboard(p: Parent, life: Life) {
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
  mouse.userData.live = true;
  life.ticks.push(({ lean }) => mouse.position.set(lean.x * 0.34, 0.009, 0.012 - lean.y * 0.4));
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
  const hood = new T.MeshStandardMaterial({ color: "#1f2a35", roughness: 0.3, metalness: 0.55, side: T.DoubleSide });
  mesh(shade, hood, new T.CylinderGeometry(0.065, 0.158, 0.148, 56, 1, true), 0, -0.085, 0);
  cylinder(shade, "#af7546", 0, -0.16, 0, 0.16, 0.009);
  const inside = luminous("#ffb866", null, 1.5),
    bulb = luminous("#ffd9a0", null, 5);
  cylinder(shade, inside, 0, -0.166, 0, 0.156, 0.004);
  ball(shade, bulb, 0, -0.169, 0, 0.053, 0.038, 0.053);
  const glow = new T.Sprite(softSprite());
  glow.position.set(0, -0.2, 0.038);
  glow.scale.setScalar(0.4);
  shade.add(glow);
  return (on: boolean) => {
    glow.visible = on;
    inside.color.set(on ? "#ffb866" : "#3b2a22").multiplyScalar(on ? 1.5 : 0.5);
    bulb.color.set(on ? "#ffd9a0" : "#8d8d97").multiplyScalar(on ? 5 : 0.4);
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

function miniCar(p: Parent, models: Models) {
  const car = group(p, 0.952, 0.7415, 0.335, "racing");
  car.rotation.y = 0.32;
  const carbon = solid("#17181d", 0.42), wood = solid("#4a2c1f", 0.4), rubber = solid("#141417", 0.88);
  box(car, wood, 0, 0.0085, 0, 0.4, 0.017, 0.186, 0.004);
  box(car, solid("#0f1013", 0.25), 0, 0.0177, 0, 0.386, 0.002, 0.172, 0.0009);
  const plate = label(car, 0.13, 0.0085, 0.0936, 0.07, 0.011, "GP BRASIL", "#f0c98a");
  plate.renderOrder = 1;
  const body = group(car, 0, 0.02, 0);
  body.scale.setScalar(1.05);
  const paint = solid("#d3160f", 0.2);
  mesh(body, paint, models.racer, 0, 0, 0);
  box(body, carbon, 0.024, 0.0075, 0, 0.19, 0.003, 0.108, 0.001); // assoalho
  // Asas em lâminas, com as placas nas pontas.
  for (let i = 0; i < 3; i++) {
    const blade = box(body, i ? paint : carbon, -0.166 + i * 0.0095, 0.0115 + i * 0.0036, 0, 0.0105, 0.0016, 0.138, 0.0005);
    blade.rotation.z = 0.1 + i * 0.16;
    const flap = box(body, i === 1 ? carbon : paint, 0.139 + i * 0.0075, 0.071 + i * 0.0045, 0, 0.012, 0.0018, 0.092, 0.0005);
    flap.rotation.z = 0.2 + i * 0.2;
  }
  for (const s of [-1, 1]) {
    box(body, paint, -0.158, 0.0165, s * 0.0695, 0.034, 0.0165, 0.0016, 0.0005);
    box(body, carbon, 0.146, 0.063, s * 0.0465, 0.031, 0.043, 0.0016, 0.0005);
    box(body, carbon, 0.143, 0.045, s * 0.006, 0.006, 0.05, 0.0018);
    pipe(body, carbon, 0.0021, [[-0.047, 0.057, 0], [-0.03, 0.069, s * 0.0125], [-0.006, 0.0705, s * 0.0135], [0.012, 0.064, s * 0.0095]]);
    for (const [x, r, w] of [[-0.108, 0.0315, 0.026], [0.112, 0.033, 0.034]]) {
      const z = s * (0.0655 - w * 0.06);
      const outline = [[0.58, -0.5], [0.84, -0.5], [0.95, -0.44], [1, -0.3], [1, 0.3], [0.95, 0.44], [0.84, 0.5], [0.58, 0.5]];
      const tyre = mesh(body, rubber, new T.LatheGeometry(outline.map(([a, b]) => new T.Vector2(a * r, b * w)), 40), x, r + 0.001, z);
      tyre.rotation.x = Math.PI / 2;
      disk(body, solid("#2c2e35", 0.35, 0.8), x, r + 0.001, z, r * 0.6, w * 0.8);
      const face = z + s * w * 0.47;
      const stripe = mesh(body, solid("#f2c531", 0.6), new T.TorusGeometry(r * 0.8, 0.0011, 5, 40), x, r + 0.001, face);
      stripe.scale.z = 0.5;
      for (let i = 0; i < 5; i++) {
        const spoke = box(body, solid("#a9adb5", 0.3, 0.9), x, r + 0.001, face - s * 0.0025, r * 1.1, 0.0028, 0.002);
        spoke.rotation.z = (i * Math.PI) / 5;
      }
      disk(body, solid("#d3160f", 0.4), x, r + 0.001, face, 0.0042, 0.003);
      for (const dx of [-0.017, 0.013]) pipe(body, carbon, 0.0012, [[x + dx, 0.03, s * 0.012], [x + dx * 0.4, 0.034, s * 0.032], [x, r, z - s * w * 0.4]]);
    }
  }
  ball(body, solid("#ffc531", 0.22), -0.022, 0.0575, 0, 0.0118, 0.0112, 0.0105, 24);
  ball(body, solid("#10131c", 0.1), -0.0272, 0.0585, 0, 0.0082, 0.0044, 0.0094, 16);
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
        c.shadowColor = blur === 9 ? "#100914b8" : "#210b1480";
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
    shadow(0.952, 0.335, 0.4, 0.19, 0.32);
    shadow(1.074, -0.075, 0.375, 0.29, -0.24);
    shadow(-0.611, 0.147, 0.21, 0.059, 0.27);
    shadow(-0.968, 0.309, 0.166, 0.166, 0, true);
    shadow(-0.72, 0.417, 0.161, 0.165, -0.18);
  });
  panel(root, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), 0, 0.741, -0.026, 2.54, 1.213).rotation.x =
    -Math.PI / 2;
}

const NOISE = `float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }`;
function steam(mug: Parent, life: Life) {
  const t = { value: 0 };
  const m = new T.ShaderMaterial({
    uniforms: { t },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: "varying vec2 p; void main(){ p=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: `varying vec2 p; uniform float t; ${NOISE}
void main(){
  float bend=(noise(vec2(p.y*2.2-t*.28,t*.07))-.5)*.62*p.y;
  float x=(p.x-.5+bend)*(2.7-p.y*1.1);
  float wisp=noise(vec2(x*5.+3.,p.y*3.4-t*.5))*noise(vec2(x*9.,p.y*5.-t*.72));
  float a=smoothstep(.16,.62,wisp)*exp(-x*x*7.)*smoothstep(0.,.16,p.y)*smoothstep(1.,.35,p.y);
  gl_FragColor=vec4(vec3(1.,.86,.72)*.75,a*.38);
}`,
  });
  const o = panel(mug, m, 0, 0.325, 0, 0.2, 0.32);
  o.rotation.y = 0.55;
  o.raycast = () => {};
  life.ticks.push((now) => (t.value = now.t));
}
// Poeira boiando no cone de luz da luminária.
function dust(root: Parent, life: Life) {
  const count = 90, spots = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) spots[i] = Math.random();
  const geo = new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(spots, 3));
  const t = { value: 0 }, power = { value: 1 };
  const m = new T.ShaderMaterial({
    uniforms: { t, power },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float t; varying float glow;
void main(){
  vec3 s=position; float y=fract(s.y+t*.012*(.5+s.x));
  float r=(.05+(1.-y)*.42)*sqrt(s.x), a=s.z*6.283+t*.09*(s.x-.5);
  vec3 p=vec3(-.7+(1.-y)*.17+cos(a)*r+sin(t*.4+s.z*30.)*.012, .76+y*.4, -.1+sin(a)*r);
  vec4 v=modelViewMatrix*vec4(p,1.);
  glow=smoothstep(0.,.15,y)*smoothstep(1.,.8,y)*(.45+.55*sin(t*(.6+s.x)+s.z*40.));
  gl_PointSize=(1.4+s.x*2.2)*(2.1/-v.z); gl_Position=projectionMatrix*v;
}`,
    fragmentShader: "varying float glow; uniform float power; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.72,.42)*1.3,max(0.,glow)*smoothstep(.5,.1,d)*.5*power); }",
  });
  const cloud = new T.Points(geo, m);
  cloud.frustumCulled = false;
  cloud.raycast = () => {};
  root.add(cloud);
  life.ticks.push((now) => (t.value = now.t));
  return (on: boolean) => void (power.value = on ? 1 : 0); // sem luz, a poeira some
}

export function setup(root: Parent, photo: HTMLImageElement, models: Models, life: Life) {
  const wood = paper(oak(), 0.46, 0.5);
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
  const cursor = crt(root, life);
  keyboard(root, life);
  const bulb = lamp(root);
  miniCar(root, models);
  const pol = group(root, -0.611, 0.869, 0.134, "photo");
  pol.rotation.set(-0.26, 0.27, 0.058);
  box(pol, "#fff3da", 0, 0, 0, 0.204, 0.259, 0.006);
  const picture = texture(384, 401, (c) => {
    if (photo.naturalWidth) c.drawImage(photo, 0, 0, 600, 626, 0, 0, 384, 401);
  });
  panel(pol, paper(picture, 0.35), 0, 0.018, 0.0035, 0.181, 0.189);
  label(pol, 0, -0.099, 0.004, 0.14, 0.039, "Cadu  ♡", "#2c3245", "italic 60px cursive");
  box(pol, shade, 0, -0.023, -0.067, 0.033, 0.209, 0.012).rotation.x = 0.49;
  const mug = group(root, -0.968, 0.7405, 0.309);
  const glaze = solid("#1d5a6b", 0.2);
  // Caneca torneada, com pé, lábio arredondado e parede de dentro.
  const wall = [[0, 0], [0.07, 0], [0.077, 0.006], [0.0805, 0.03], [0.0835, 0.18], [0.0825, 0.187], [0.08, 0.189], [0.0775, 0.186], [0.076, 0.15], [0.075, 0.12]];
  mesh(mug, glaze, new T.LatheGeometry(wall.map(([x, y]) => new T.Vector2(x, y)), 64), 0, 0, 0);
  cylinder(mug, solid("#2a140b", 0.08), 0, 0.166, 0, 0.0765, 0.002, undefined, 48);
  pipe(mug, glaze, 0.0125, [
    [-0.076, 0.152, 0],
    [-0.122, 0.151, 0],
    [-0.141, 0.112, 0],
    [-0.124, 0.063, 0],
    [-0.076, 0.044, 0],
  ]);
  steam(mug, life);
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
  const motes = dust(root, life);
  const switchLamp = (on: boolean) => {
    bulb(on);
    motes(on);
  };
  return { switchLamp, cursor };
}
