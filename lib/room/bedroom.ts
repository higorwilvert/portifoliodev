import { mma, padel } from "./sports";
import * as T from "three";
import { box, ball, group, mesh, panel, contact, pipe, paper, texture, label, luminous, softSpot, Parent, disk, Point } from "./kit";
import { circuit, oak, plaster, city, cinema, rand, grain } from "./prints";

const black = "#181621",
  gold = "#ca8745",
  brass = "#bb9353",
  red = "#d53b29",
  cream = "#f2e0b4",
  navy = "#193550";
function walls(root: Parent) {
  const paint = paper(plaster()),
    wood = paper(oak());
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
  panel(root, paper(rug), 0.52, 0.002, 1.19, 3.21, 2.73).rotation.x = -Math.PI / 2;
}

function gallery(root: Parent) {
  const g = group(root, 0, 0, -0.655, "racing");
  const pool = texture(192, 256, (c) => {
    for (let i = 1; i < 95; i++) {
      c.fillStyle = "rgba(255,186,96,.018)";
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
  const beam = new T.MeshBasicMaterial({ map: pool, transparent: true, opacity: 0.46, blending: T.AdditiveBlending, depthWrite: false });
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
    disk(spot, luminous("#ffcc80"), 0, 0, 0.052, 0.036);
    panel(g, beam, x, 1.755, 0.076, 0.62, 0.72);
    panel(g, softSpot("#ffb964", 0.7, true), x, 2.085, 0.009, 0.36, 0.246);
    panel(g, softSpot("#ffb24e", 0.28, true), x, 1.954, 0.079, 0.63, 0.58);
  }
  box(g, "#65412b", 0, 2.237, 0.125, 2.35, 0.062, 0.254);
  for (let i = 0; i < 13; i++) {
    const book = group(g, -1.03 + i * 0.059 + (i >= 11 ? 0.025 : 0), 2.407, 0.11);
    book.rotation.z = i >= 11 ? -0.16 : 0;
    box(book, [red, navy, cream, black, gold][i % 5], 0, 0, 0, 0.054, 0.277, 0.185);
    box(book, brass, 0, 0.084, 0.093, 0.048, 0.012, 0.004);
  }
}

function flags(root: Parent, uno: HTMLImageElement) {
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
  mesh(pennant, paper(cloth), geo, 0, 0, 0);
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
  for (const pts of [points, other]) {
    pipe(root, black, 0.004, pts);
    const curve = new T.CatmullRomCurve3(pts.map((pt) => new T.Vector3(...pt)));
    const glow = softSpot("#ff9236", 0.7, true);
    const bulb = luminous("#ffe1a5");
    const count = Math.round(curve.getLength() / 0.113);
    for (let i = 1; i < count; i++) {
      const a = curve.getPointAt(i / count);
      ball(root, bulb, a.x, a.y - 0.024, a.z, 0.014, 0.022, 0.014, 10);
      box(root, black, a.x, a.y, a.z, 0.015, 0.022, 0.016);
      const sp = new T.Sprite(
        new T.SpriteMaterial({
          color: glow.color,
          opacity: 0.66,
          map: glow.map,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      sp.scale.setScalar(0.162);
      sp.position.set(a.x, a.y - 0.031, a.z + 0.023);
      root.add(sp);
    }
  }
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

function sports(root: Parent, ufc: HTMLImageElement) {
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
  const leather = texture(512, 256, (c) => {
    c.fillStyle = "#d46a29";
    c.fillRect(0, 0, 512, 256);
    grain(c, 34);
  });
  ball(ballGroup, paper(leather), 0, 0, 0, 0.158, 0.158, 0.158, 36);
  for (let i = 0; i < 4; i++) {
    const hoop = new T.TorusGeometry(i < 2 ? 0.157 : 0.119, 0.0035, 5, 48);
    const ring = mesh(ballGroup, "#29191c", hoop, 0, i < 2 ? 0 : i === 2 ? 0.103 : -0.103, 0);
    if (i === 0) ring.rotation.y = Math.PI / 2;
    else ring.rotation.x = Math.PI / 2;
  }
  contact(sports, 0.598, 0.004, 0.264, 0.5, 0.46);
  padel(root);
  mma(root, ufc);
}

function media(root: Parent) {
  const window = group(root, -2.14, 1.32, 0.91);
  window.rotation.y = Math.PI / 2;
  panel(window, luminous("#fff", city()), 0, 0, 0, 1.52, 1.67);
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
  mesh(window, new T.MeshLambertMaterial({ color: "#963f38", side: T.DoubleSide }), fabric, 0, 0, 0);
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
  const radio = group(shelf, 0.033, 1.0315, 0.058, "music");
  box(radio, "#323136", 0, 0, 0, 0.699, 0.286, 0.241, 0.022);
  for (const s of [-1, 1]) {
    disk(radio, black, s * 0.221, -0.012, 0.123, 0.107);
    disk(radio, "#585059", s * 0.221, -0.012, 0.132, 0.091);
    disk(radio, black, s * 0.221, -0.012, 0.137, 0.076);
    disk(radio, "#92817c", s * 0.221, -0.012, 0.141, 0.031);
  }
  box(radio, "#1a171b", 0, -0.031, 0.121, 0.206, 0.153, 0.012);
  box(radio, "#b3a896", 0, -0.031, 0.13, 0.15, 0.077, 0.01);
  for (const s of [-1, 1]) disk(radio, black, s * 0.034, -0.03, 0.137, 0.021);
  box(radio, luminous("#ed9841"), 0, 0.079, 0.127, 0.183, 0.039, 0.005);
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

export function bedroom(root: Parent, uno: HTMLImageElement, ufc: HTMLImageElement) {
  walls(root);
  gallery(root);
  flags(root, uno);
  sports(root, ufc);
  media(root);
}
