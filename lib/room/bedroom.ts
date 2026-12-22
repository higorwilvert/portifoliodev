import { mma, padel } from "./sports";
import * as T from "three";
import { box, ball, group, mesh, panel, contact, pipe, paper, solid, texture, label, luminous, softSpot, disk, twoSided, billboard, type Life, type Parent, type Point } from "./kit";
import { flat, lit } from "./lit";
import { circuit, oak, plaster, city, cinema, rand, grain } from "./prints";

const black = "#181621",
  gold = "#ca8745",
  brass = "#bb9353",
  red = "#d53b29",
  cream = "#f2e0b4",
  navy = "#193550";
function walls(root: Parent) {
  const paint = paper(plaster(), 0.92, 0.35),
    wood = paper(oak(), 0.5, 0.5);
  box(root, paint, 0, 1.425, -0.715, 4.5, 2.85, 0.1);
  box(root, paint, 0, 1.425, 3.5, 4.5, 2.85, 0.1);
  box(root, wood, 0, -0.05, 1.42, 4.5, 0.1, 4.15);
  box(root, "#454151", 0, 2.875, 1.42, 4.5, 0.05, 4.15);
  for (const s of [-1, 1]) {
    const side = group(root, s * 2.25, 1.425, 1.42);
    side.rotation.y = (-Math.PI / 2) * s;
    box(side, paint, 0, 0, 0, 4.3, 2.85, 0.1);
    box(side, wood, 0, -1.359, 0.071, 4.2, 0.132, 0.055);
    box(side, cream, 0, 1.37, 0.075, 4.2, 0.11, 0.065);
  }
  box(root, wood, 0, 0.063, -0.616, 4.4, 0.126, 0.079);
  const rug = texture(512, 512, (c) => {
    c.fillStyle = "#295265";
    c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 5; j++) {
      c.lineWidth = j === 2 ? 15 : 3;
      c.strokeStyle = j === 2 ? "#ab5632" : "#edbb77";
      c.strokeRect(10 + 11 * j, 10 + 11 * j, 492 - 22 * j, 492 - 22 * j);
    }
    for (let k = 0; k < 7; k++)
      for (let j = 0; j < 7; j++) {
        c.save();
        c.translate(93 + k * 54, 93 + j * 54);
        c.rotate(Math.PI / 4);
        c.fillStyle = (j + k) % 2 ? "#193646" : "#ce9d65";
        c.fillRect(-13, -13, 26, 26);
        c.fillStyle = "#704536";
        c.fillRect(-6, -6, 12, 12);
        c.restore();
      }
    grain(c, 32);
  });
  panel(root, paper(rug, 1, 1.6), 0.52, 0.002, 1.19, 3.21, 2.73).rotation.x = -Math.PI / 2;
}

function gallery(root: Parent) {
  const g = group(root, 0, 0, -0.655, "racing");
  const pool = texture(192, 256, (c) => {
    for (let i = 1; i < 95; i++) {
      c.fillStyle = "rgba(255,196,138,.018)";
      c.beginPath();
      c.moveTo(96, 0);
      c.lineTo(96 - i, 242);
      c.lineTo(96 + i, 242);
      c.fill();
    }
    c.globalCompositeOperation = "destination-in";
    const grad = c.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "white");
    grad.addColorStop(1, "transparent");
    c.fillStyle = grad;
    c.fillRect(0, 0, 192, 256);
  });
  const beam = flat({ map: pool, transparent: true, opacity: 0.17, blending: T.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.5;
    panel(g, softSpot("#100813", 0.9), x, 1.67, 0.003, 0.78, 0.96);
    box(g, black, x, 1.697, 0.032, 0.456, 0.61, 0.05, 0.006);
    panel(g, paper(circuit(i)), x, 1.697, 0.059, 0.411, 0.557);
    for (const s of [-1, 1]) {
      box(g, "#272124", x + s * 0.214, 1.697, 0.063, 0.019, 0.592, 0.017, 0.003);
      box(g, "#272124", x, 1.697 + s * 0.29, 0.063, 0.428, 0.019, 0.017, 0.003);
    }
    box(g, black, x, 2.158, 0.058, 0.053, 0.088, 0.118, 0.006);
    const spot = group(g, x, 2.141, 0.127);
    spot.rotation.x = 0.91;
    disk(spot, black, 0, 0, 0, 0.041, 0.101);
    disk(spot, luminous("#ffc27a", 4), 0, 0, 0.052, 0.034);
    panel(g, beam, x, 1.755, 0.076, 0.62, 0.72);
    panel(g, softSpot("#ffb964", 0.42, true), x, 2.085, 0.009, 0.36, 0.246);
    panel(g, softSpot("#ffae62", 0.1, true), x, 1.954, 0.079, 0.63, 0.58);
  }
  box(g, "#65412b", 0, 2.237, 0.125, 2.35, 0.062, 0.254);
  for (let i = 0; i < 13; i++) {
    const book = group(g, -1.03 + i * 0.059 + (i >= 11 ? 0.025 : 0), 2.407, 0.11);
    book.rotation.z = i >= 11 ? -0.16 : 0;
    box(book, [red, navy, cream, black, gold][i % 5], 0, 0, 0, 0.054, 0.277, 0.185);
    box(book, brass, 0, 0.084, 0.093, 0.048, 0.012, 0.004);
  }
}

function flags(root: Parent, uno: HTMLImageElement, life: Life) {
  // Flâmula universitária com cordões de fixação e relevo de tecido.
  const pennant = group(root, -1.667, 1.842, -0.603, "uno");
  pennant.rotation.z = 0.043;
  const cloth = texture(1024, 444, (c) => {
    function triangle(x: number, y: number, end: number, color: string) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(end, 222);
      c.lineTo(x, 444 - y);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    triangle(0, 0, 1024, "#ebae41");
    triangle(20, 26, 938, "#132477");
    c.strokeStyle = "#edbd6f";
    c.setLineDash([7, 5]);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(32, 43);
    c.lineTo(873, 222);
    c.lineTo(32, 401);
    c.stroke();
    if (uno.naturalWidth) {
      c.fillStyle = "#fff5df";
      c.beginPath();
      c.arc(171, 222, 117, 0, 7);
      c.fill();
      c.save();
      c.beginPath();
      c.rect(104, 130, 137, 187);
      c.clip();
      c.drawImage(uno, 104, 130, 483, 186);
      c.restore();
    }
    c.fillStyle = "#ffc15d";
    c.font = "bold 26px Arial";
    c.fillText("UNIVERSIDADE", 309, 175);
    c.fillStyle = "#fff5dc";
    c.font = "italic 900 69px Impact, Arial";
    c.fillText("UNOCHAPECÓ", 300, 244, 383);
    c.fillStyle = "#f7c466";
    c.font = "bold 25px monospace";
    c.fillText("CHAPECÓ  •  SC", 311, 284);
    grain(c, 25);
  });
  const geo = new T.PlaneGeometry(0.659, 0.321, 24, 2);
  const v = geo.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = geo.attributes.uv.getX(i);
    v.setXYZ(i, x * 0.659, v.getY(i) * (1 - x), 0.004 * Math.sin(x * 17));
    geo.attributes.uv.setY(i, 0.5 + (geo.attributes.uv.getY(i) - 0.5) * (1 - x));
  }
  geo.computeVertexNormals();
  mesh(pennant, paper(cloth), twoSided(geo), 0, 0, 0);
  box(pennant, "#ffce72", 0, 0, 0, 0.013, 0.325, 0.012);
  for (const s of [-1, 1]) {
    disk(pennant, brass, 0, s * 0.135, 0.008, 0.009);
    pipe(pennant, navy, 0.005, [
      [0, s * 0.133, 0],
      [-0.029, s * 0.135, 0],
      [-0.054, s * 0.15, 0.013],
    ]);
  }
  const album = group(root, -1.411, 1.48, -0.603, "record");
  album.rotation.z = -0.046;
  disk(album, black, 0.154, 0, -0.02, 0.149, 0.01);
  for (let i = 0; i < 6; i++) mesh(album, "#403744", new T.TorusGeometry(0.141 - i * 0.009, 0.001, 4, 40), 0.154, 0, -0.013);
  disk(album, red, 0.154, 0, -0.012, 0.052);
  disk(album, cream, 0.154, 0, -0.007, 0.009);
  box(album, cream, 0, 0, 0, 0.322, 0.322, 0.018);
  const jacket = texture(480, 480, (c) => {
    c.fillStyle = "#f4ead5";
    c.fillRect(0, 0, 480, 480);
    ["#2c74a7", "#e5b632", "#c33125"].forEach((color, i) => {
      for (let j = 0; j < 12; j++) {
        c.fillStyle = color;
        c.fillRect(20 + rand() * 25, 145 + i * 70 + j * 6, 392 + rand() * 45, 6);
      }
    });
    c.fillStyle = "#171622";
    c.font = "900 85px Impact, Arial";
    c.fillText("THE POLICE", 24, 110, 428);
    c.font = "bold 36px Arial";
    c.fillText("EVERY BREATH YOU TAKE", 26, 423, 427);
    grain(c, 34);
  });
  panel(album, paper(jacket), 0, 0, 0.011, 0.318, 0.318);
  // As lâmpadas terminam nos cantos da prateleira, longe da persiana.
  const points: Point[] = [
    [-2.192, 2.286, -0.255],
    [-1.843, 2.075, -0.452],
    [-1.486, 2.064, -0.496],
    [-1.175, 2.229, -0.436],
  ];
  const other: Point[] = [
    [1.175, 2.229, -0.436],
    [1.694, 2.064, -0.498],
    [2.075, 2.146, -0.253],
    [2.192, 2.31, 0.526],
  ];
  const spots: T.Vector3[] = [];
  for (const pts of [points, other]) {
    pipe(root, black, 0.004, pts);
    const curve = new T.CatmullRomCurve3(pts.map((pt) => new T.Vector3(...pt)));
    const count = Math.round(curve.getLength() / 0.113);
    for (let i = 1; i < count; i++) {
      const a = curve.getPointAt(i / count);
      spots.push(a.clone().setY(a.y - 0.026));
      box(root, black, a.x, a.y, a.z, 0.015, 0.022, 0.016);
    }
  }
  // Cada lâmpada tem o próprio ritmo. Com música, todas acompanham o grave.
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(1, 12, 10), flat({}), spots.length);
  const place = new T.Matrix4(), tint = new T.Color();
  spots.forEach((v, i) => {
    bulbs.setMatrixAt(i, place.makeScale(0.0135, 0.021, 0.0135).setPosition(v));
    bulbs.setColorAt(i, tint.set("#fff"));
  });
  bulbs.frustumCulled = false;
  root.add(bulbs);
  const hues = ["#ffb35c", "#ff9f4a", "#ffc987"].map((c) => new T.Color(c));
  life.ticks.push(({ t, bass, playing }) => {
    spots.forEach((_, i) => {
      const own = 0.5 + 0.5 * Math.sin(t * (0.7 + (i % 5) * 0.23) + i * 2.4);
      bulbs.setColorAt(i, tint.copy(hues[i % 3]).multiplyScalar(playing ? 1.6 + bass * 5 + own * 0.8 : 1.9 + own * 2.1));
    });
    bulbs.instanceColor!.needsUpdate = true;
  });
  // Cada flâmula acompanha dois pontos do cordão. A ponta mais baixa
  // ainda passa acima do varão, mesmo no centro da curva.
  const cord: Point[] = [
    [-2.192, 2.647, -0.123],
    [-2.125, 2.548, 1.137],
    [-2.192, 2.647, 2.397],
  ];
  pipe(root, cream, 0.004, cord);
  const curve = new T.CatmullRomCurve3(cord.map((v) => new T.Vector3(...v)));
  for (let i = 0; i < 10; i++) {
    const a = curve.getPointAt((i + 0.08) / 10);
    const b = curve.getPointAt((i + 0.92) / 10);
    const tip = a
      .clone()
      .lerp(b, 0.5)
      .add(new T.Vector3(0.016, -0.198, 0));
    const geo = new T.BufferGeometry().setFromPoints([a, b, tip]);
    geo.computeVertexNormals();
    mesh(root, [cream, red, navy, gold][i % 4], geo, 0, 0, 0);
  }
}

function sports(root: Parent, ufc: HTMLImageElement, life: Life) {
  const sports = group(root, 2.145, 0, 0.63, "court");
  sports.rotation.y = -Math.PI / 2;
  const jersey = group(sports, 0.015, 1.406, 0.022);
  box(jersey, black, 0, 0, 0, 0.766, 1.046, 0.041);
  box(jersey, "#b99868", 0, 0, 0.022, 0.702, 0.98, 0.011);
  const fabric = texture(500, 700, (c) => {
    c.fillStyle = "#1e2530";
    c.fillRect(0, 0, 500, 700);
    const shirt = new Path2D("M102 60 L182 39 Q249 175 318 39 L398 60 Q372 218 451 239 L451 625 L49 625 L49 239 Q128 218 102 60Z");
    c.fillStyle = "#cd382b";
    c.fill(shirt);
    c.lineWidth = 19;
    c.strokeStyle = "#111622";
    c.stroke(shirt);
    c.lineWidth = 8;
    c.strokeStyle = "#fff2da";
    c.stroke(shirt);
    c.textAlign = "center";
    c.font = "bold 66px Impact, Arial";
    c.fillStyle = "#fff2da";
    c.fillText("WILVERT", 250, 258, 340);
    c.font = "bold 265px Impact, Arial";
    c.lineWidth = 15;
    c.strokeStyle = "#1a1a25";
    c.strokeText("23", 250, 521, 350);
    c.fillText("23", 250, 521, 350);
    c.save();
    c.clip(shirt);
    for (const x of [63, 102, 317, 393]) {
      const fold = c.createLinearGradient(x, 0, x + 55, 0);
      fold.addColorStop(0, "#140f1200");
      fold.addColorStop(0.45, "#1d091239");
      fold.addColorStop(0.58, "#ffe7bc15");
      fold.addColorStop(1, "#ffffff00");
      c.fillStyle = fold;
      c.fillRect(x, 0, 55, 700);
    }
    c.restore();
    grain(c, 28);
  });
  panel(jersey, paper(fabric), 0, 0, 0.03, 0.684, 0.956);
  // Mini tabela de parede. A rede usa duas famílias de diagonais, unidas no lote da parede.
  const backboard = group(sports, 0.935, 1.589, 0.024);
  box(backboard, black, 0, 0, 0, 0.856, 0.588, 0.039, 0.018);
  const board = texture(768, 512, (c) => {
    c.fillStyle = "#edd8b7";
    c.fillRect(0, 0, 768, 512);
    c.strokeStyle = "#a5291f";
    c.lineWidth = 18;
    c.strokeRect(19, 19, 730, 474);
    c.strokeRect(224, 179, 320, 231);
    c.fillStyle = "#272632";
    c.font = "italic 900 59px Impact, Arial";
    c.textAlign = "center";
    c.fillText("WILVERT", 384, 111);
    for (const s of [-1, 1]) {
      c.fillStyle = "#c43521";
      c.fillRect(384 + s * 250 - 59, 82, 118, 9);
      c.fillRect(384 + s * 250 - 59, 99, 118, 5);
    }
    grain(c, 23);
  });
  panel(backboard, paper(board), 0, 0, 0.021, 0.828, 0.563);
  box(backboard, red, 0, -0.191, 0.068, 0.156, 0.085, 0.098, 0.009);
  const net = group(backboard, 0, -0.175, 0.294);
  net.userData.live = true;
  mesh(net, "#d13a1f", new T.TorusGeometry(0.196, 0.014, 8, 44), 0, 0, 0).rotation.x = Math.PI / 2;
  for (let k = 0; k < 12; k++)
    for (const s of [-1, 1]) {
      const pts: Point[] = [];
      for (let j = 0; j <= 5; j++) {
        const theta = ((k + (s * j) / 2) * Math.PI) / 6;
        const r = 0.189 - 0.015 * j;
        pts.push([Math.sin(theta) * r, -j * 0.052, Math.cos(theta) * r]);
      }
      mesh(net, cream, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 10, 0.0033, 4), 0, 0, 0);
    }
  mesh(net, cream, new T.TorusGeometry(0.114, 0.004, 5, 24), 0, -0.26, 0).rotation.x = Math.PI / 2;
  // A bola fica no tapete, fora da cama e do alcance da cauda.
  const ballGroup = group(sports, 0.598, 0.163, 0.264);
  ballGroup.rotation.z = -0.39;
  ballGroup.userData.live = true;
  const leather = texture(512, 256, (c) => {
    c.fillStyle = "#d46a29";
    c.fillRect(0, 0, 512, 256);
    grain(c, 34);
  });
  ball(ballGroup, paper(leather, 0.62, 0.8), 0, 0, 0, 0.158, 0.158, 0.158, 48);
  for (let i = 0; i < 4; i++) {
    const hoop = new T.TorusGeometry(i < 2 ? 0.157 : 0.119, 0.0035, 5, 48);
    const ring = mesh(ballGroup, "#29191c", hoop, 0, i < 2 ? 0 : i === 2 ? 0.103 : -0.103, 0);
    if (i === 0) ring.rotation.y = Math.PI / 2;
    else ring.rotation.x = Math.PI / 2;
  }
  const shadow = contact(sports, 0.598, 0.004, 0.264, 0.5, 0.46);
  // Arremesso: sobe por fora do aro, cai no meio da rede, quica e volta rolando para o lugar.
  const HOOP = 0.86; // segundos até passar pelo aro
  let air = -1, height = 0, speed = 0, x = 0.598, z = 0.264, stretch = 0;
  life.pokes.court = () => {
    if (air >= 0) return;
    air = 0;
    speed = 5.67;
  };
  life.ticks.push(({ dt }) => {
    if (air < 0) return;
    const before = air;
    air += dt;
    speed -= 9.8 * dt;
    height += speed * dt;
    if (height < 0) {
      height = 0;
      speed = speed < -0.6 ? -speed * 0.58 : 0;
    }
    if (air < HOOP) {
      const u = air / HOOP;
      x = 0.598 + 0.337 * u;
      z = 0.264 + 0.054 * u + 0.47 * Math.sin(Math.PI * u) ** 0.9;
    } else {
      if (before < HOOP) stretch = 1;
      if (air > 1.2) {
        const back = 1 - Math.exp(-dt * 2.2);
        x += (0.598 - x) * back;
        z += (0.264 - z) * back;
      }
    }
    stretch = Math.max(0, stretch - dt * 1.7);
    const pull = Math.sin(stretch * Math.PI * 3) * stretch;
    net.scale.set(1 + Math.max(0, pull) * 0.16, 1 + pull * 0.2, 1 + Math.max(0, pull) * 0.16);
    ballGroup.position.set(x, 0.163 + height, z);
    ballGroup.rotation.x -= dt * (height || speed ? 5 : 0);
    shadow.position.set(x, 0.005, z);
    (shadow.material as T.Material).opacity = 0.76 / (1 + height * 4);
    shadow.scale.setScalar(1 + height * 0.5);
    if (air > 4.5 && !speed && !height) {
      air = -1;
      net.scale.setScalar(1);
    }
  });
  padel(root);
  mma(root, ufc, life);
}

function media(root: Parent, life: Life) {
  const window = group(root, -2.14, 1.32, 0.91);
  window.rotation.y = Math.PI / 2;
  panel(window, skyline(life), 0, 0, 0, 1.52, 1.67);
  for (const side of [-1, 1]) {
    box(window, navy, side * 0.786, 0, 0.025, 0.066, 1.756, 0.085);
    box(window, cream, 0, side * 0.849, 0.032, 1.63, 0.069, 0.105);
  }
  box(window, navy, 0, 0, 0.022, 0.043, 1.67, 0.059);
  for (let i = 0; i < 7; i++) box(window, "#655041", 0, 0.8 - i * 0.06, 0.071, 1.53, 0.024, 0.068).rotation.x = 0.23;
  // Varão, argolas e tecido ficam à frente das lâminas. O caimento termina
  // acima do peitoril, incluindo a ondulação da bainha.
  const rodY = 0.945;
  pipe(window, brass, 0.013, [
    [-0.91, rodY, 0.189],
    [0.91, rodY, 0.189],
  ]);
  for (const side of [-1, 1]) {
    ball(window, brass, 0.915 * side, rodY, 0.189, 0.026);
    pipe(window, black, 0.01, [
      [0.845 * side, rodY, -0.05],
      [0.845 * side, rodY, 0.193],
    ]);
  }
  const fabric = new T.PlaneGeometry(1, 1, 60, 12);
  const coords = fabric.attributes.position,
    uv = fabric.attributes.uv;
  for (let i = 0; i < coords.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i),
      wave = Math.PI * 10 * u;
    coords.setXYZ(
      i,
      -0.862 + (0.415 - 0.062 * v) * u,
      -0.791 + 1.706 * v + 0.007 * Math.cos(wave) * (1 - v),
      0.19 + Math.sin(wave - 0.3 * v) * (0.043 - 0.014 * v),
    );
  }
  fabric.computeVertexNormals();
  mesh(window, lit({ color: "#8e3a34", roughness: 0.95, shadowSide: T.DoubleSide }), twoSided(fabric), 0, 0, 0);
  for (let i = 0; i <= 5; i++) {
    mesh(window, brass, new T.TorusGeometry(0.026, 0.004, 5, 16), -0.862 + i * 0.0706, rodY - 0.011, 0.182).rotation.y = Math.PI / 2;
  }
  box(window, cream, 0, -0.865, 0.119, 1.74, 0.071, 0.283);
  const shelf = group(root, -1.74, 0, -0.333);
  box(shelf, "#301e20", 0, 0.435, -0.208, 0.812, 0.87, 0.082);
  for (let i = 0; i < 3; i++) box(shelf, "#976039", 0, i * 0.414 + 0.031, 0.018, 0.854, 0.059, 0.526);
  for (const s of [-1, 1]) box(shelf, "#845133", 0.392 * s, 0.431, 0.263, 0.056, 0.845, 0.052);
  const movie = group(shelf, 0, 0.0605, 0.225, "movie");
  const names = ["INTERESTELAR", "PIT LANE", "CINEMA", "FITA 01", "35 MM", "REC", "INTERVALO", "SC", "VHS", "1999", "Nº 04"];
  for (let i = 0; i < 11; i++) {
    const vhs = group(movie, (i - 5) * 0.064, 0.162, 0);
    box(vhs, [black, "#6c3831", navy][i % 3], 0, 0, 0, 0.062, 0.324, 0.059, 0.004);
    box(vhs, i % 3 === 0 ? red : cream, 0, 0.015, 0.031, 0.051, 0.246, 0.003);
    label(vhs, 0, 0.017, 0.034, 0.213, 0.044, names[i], black, "bold 62px monospace").rotation.z = -Math.PI / 2;
  }
  const vinyl = group(shelf, -0.138, 0.6365, 0.225, "music");
  box(vinyl, red, 0, 0, 0, 0.323, 0.324, 0.026);
  disk(vinyl, black, 0.159, 0, -0.033, 0.159, 0.012);
  disk(vinyl, gold, 0.159, 0, -0.023, 0.052);
  disk(vinyl, cream, 0, 0.03, 0.017, 0.105);
  label(vinyl, 0, -0.106, 0.017, 0.249, 0.044, "STEREO   /   45", cream);
  const cones: T.Group[] = [], reels: T.Group[] = [];
  const radio = group(shelf, 0.033, 1.0315, 0.058, "music");
  box(radio, "#323136", 0, 0, 0, 0.699, 0.286, 0.241, 0.022);
  for (const s of [-1, 1]) {
    disk(radio, solid("#8d8f98", 0.3, 0.9), s * 0.221, -0.012, 0.123, 0.107);
    disk(radio, black, s * 0.221, -0.012, 0.129, 0.098);
    const cone = group(radio, s * 0.221, -0.012, 0.137);
    cone.userData.live = true;
    disk(cone, "#585059", 0, 0, 0, 0.087);
    disk(cone, "#24222a", 0, 0, 0.003, 0.074);
    disk(cone, "#3a3741", 0, 0, 0.0045, 0.052);
    disk(cone, solid("#b9a49a", 0.28, 0.6), 0, 0, 0.007, 0.03);
    cones.push(cone);
  }
  box(radio, "#1a171b", 0, -0.031, 0.121, 0.206, 0.153, 0.012);
  box(radio, "#b3a896", 0, -0.031, 0.13, 0.15, 0.077, 0.01);
  for (const s of [-1, 1]) {
    const reel = group(radio, s * 0.034, -0.03, 0.137);
    reel.userData.live = true;
    disk(reel, black, 0, 0, 0, 0.021);
    for (let i = 0; i < 3; i++) box(reel, "#e9e0cd", 0, 0, 0.0052, 0.034, 0.004, 0.002).rotation.z = (i * Math.PI) / 3;
    reels.push(reel);
  }
  const dial = luminous("#ed9841", 1.3);
  box(radio, dial, 0, 0.079, 0.127, 0.183, 0.039, 0.005);
  const song = texture(64, 64, (c) => {
    c.fillStyle = "#fff";
    c.font = "bold 58px Arial";
    c.textAlign = "center";
    c.fillText("♫", 32, 52);
  });
  const notes = [0, 1, 2].map((i) => {
    return billboard(radio, flat({ map: song, color: ["#ffd27a", "#8ff1ff", "#ff9ad0"][i], transparent: true, depthWrite: false }));
  });
  life.ticks.push(({ t, dt, bass, playing }) => {
    cones.forEach((o) => o.position.setZ(0.137 + bass * 0.012));
    if (playing) reels.forEach((o) => (o.rotation.z -= dt * 2.6));
    dial.color.set("#ed9841").multiplyScalar(playing ? 1.5 + bass * 1.6 : 1.1);
    notes.forEach((o, i) => {
      const age = (t * 0.34 + i / 3) % 1;
      o.visible = playing;
      o.position.set(-0.16 + i * 0.16 + Math.sin(t * 1.7 + i * 2) * 0.035, 0.2 + age * 0.36, 0.13);
      o.scale.setScalar(0.085 * Math.min(1, age * 6));
      o.material.opacity = Math.min(1, (1 - age) * 2.4);
    });
  });
  label(radio, 0, 0.078, 0.131, 0.151, 0.036, "FM 101.5");
  for (let i = 0; i < 6; i++) box(radio, i ? shadeColor : red, i * 0.034 - 0.092, 0.151, 0.034, 0.028, 0.024, 0.063);
  pipe(radio, black, 0.015, [
    [-0.19, 0.14, 0],
    [-0.19, 0.225, 0],
    [0.19, 0.225, 0],
    [0.19, 0.14, 0],
  ]);
  const print = group(root, -1.924, 1.607, -0.601, "movie");
  box(print, black, 0, 0, 0, 0.447, 0.672, 0.04);
  panel(print, paper(cinema()), 0, 0, 0.023, 0.412, 0.633);
}
const shadeColor = "#b29b7d";

// A cidade fica longe da janela: ela desliza atrás da moldura quando a cabeça se move.
function skyline(life: Life) {
  const t = { value: 0 };
  life.ticks.push((now) => (t.value = now.t));
  const { map, lights } = city();
  return new T.ShaderMaterial({
    uniforms: { map: { value: map }, lights: { value: lights }, t },
    vertexShader: "varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }",
    fragmentShader: `uniform sampler2D map, lights; uniform float t; varying vec3 w;
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
void main(){
  vec3 v=w-cameraPosition;
  vec3 far=cameraPosition+v*(1.+1.4/max(.2,abs(v.x)));
  vec2 uv=clamp(vec2((1.748-far.z)/2.514,(far.y+.13)/2.762),.002,.998);
  vec3 c=texture2D(map,uv).rgb;
  float warm=texture2D(lights,uv).r;
  vec2 cell=floor(uv*vec2(68.,43.));
  float off=step(.82,hash(cell+floor(t*.07+hash(cell)*9.)));
  c=mix(c,c*vec3(.2,.2,.32),warm*off);
  c+=c*warm*(1.-off)*1.6;
  float star=smoothstep(.75,1.,min(c.r,min(c.g,c.b)))*step(.55,uv.y);
  c+=star*(.5+.5*sin(t*(1.+hash(cell)*2.)+hash(cell.yx)*30.))*.8;
  vec2 plane=vec2(fract(t*.013+.2)*1.3-.15,.8+.03*sin(t*.05));
  float d=length((uv-plane)*vec2(1.,1.1));
  c+=vec3(1.,.9,.8)*smoothstep(.0032,.001,d)*1.6+vec3(3.,.25,.2)*smoothstep(.007,.0,d)*step(.88,fract(t*.8));
  float shot=fract(t*.061+.45);
  vec2 q=uv-vec2(.18+shot*7.,.95-shot*2.6);
  float along=dot(q,normalize(vec2(7.,-2.6))), side=abs(dot(q,normalize(vec2(2.6,7.))));
  c+=vec3(1.4,1.5,1.8)*smoothstep(.0022,.0,side)*smoothstep(-.12,0.,along)*step(along,0.)*step(shot,.12);
  gl_FragColor=vec4(c*1.12,1.);
}`,
  });
}

export function bedroom(root: Parent, uno: HTMLImageElement, ufc: HTMLImageElement, life: Life) {
  walls(root);
  gallery(root);
  flags(root, uno, life);
  sports(root, ufc, life);
  media(root, life);
}
