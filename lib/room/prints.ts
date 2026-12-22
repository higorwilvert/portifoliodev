import { texture, type Pen } from "./kit";
import circuits from "./tracks.json";

// Os traçados foram projetados e simplificados a partir de
// https://github.com/bacinger/f1-circuits (licença em public/room/f1-license.txt).
export function circuit(i: number) {
  return texture(512, 680, (c) => {
    const track = circuits[i];
    const g = c.createLinearGradient(0, 0, 0, 680);
    g.addColorStop(0, "#554e45");
    g.addColorStop(0.27, "#202027");
    g.addColorStop(1, "#15141a");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 680);
    for (let j = 0; j < 115; j++) {
      c.beginPath();
      c.moveTo(rand() * 512, rand() * 680);
      c.lineTo(rand() * 512, rand() * 680);
      c.strokeStyle = "#d6b59718";
      c.lineWidth = j % 6 ? 1 : 3;
      c.stroke();
    }
    const path = new Path2D(track.path);
    c.lineJoin = "round";
    c.shadowColor = "#000";
    c.shadowBlur = 8;
    c.shadowOffsetY = 9;
    c.strokeStyle = "#9e2219";
    c.lineWidth = 17;
    c.stroke(path);
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    c.strokeStyle = "#ff5133";
    c.lineWidth = 13;
    c.stroke(path);
    c.translate(-2, -4);
    c.strokeStyle = "#ffab79";
    c.lineWidth = 3;
    c.stroke(path);
    c.textAlign = "center";
    c.fillStyle = "#fff7dc";
    c.font = "900 54px Impact, Arial";
    c.fillText(track.name, 256, 85, 430);
    c.font = "bold 18px monospace";
    c.fillText("GRAND PRIX   /   " + track.length + " M", 256, 625);
    c.fillStyle = "#f34d2b";
    c.fillRect(221, 577, 70, 8);
  });
}

let seed = 185;
export function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

// Um único quadrado de grão, repetido por cima dos impressos. Calcular ponto a ponto em cada um travava a abertura.
let noise: HTMLCanvasElement | undefined;
export function grain(c: Pen, strength = 14) {
  if (!noise) {
    noise = document.createElement("canvas");
    noise.width = noise.height = 192;
    const pen = noise.getContext("2d")!, img = pen.createImageData(192, 192);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rand() * 2 - 1;
      img.data.fill(v > 0 ? 255 : 0, i, i + 3);
      img.data[i + 3] = Math.abs(v) * 255;
    }
    pen.putImageData(img, 0, 0);
  }
  c.save();
  c.resetTransform();
  c.shadowColor = "transparent";
  c.globalAlpha = strength / 256;
  c.fillStyle = c.createPattern(noise, "repeat")!;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  c.restore();
}

export function oak() {
  return texture(1024, 512, (c) => {
    c.fillStyle = "#a46b42";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 1500; i++) {
      const y = rand() * 512;
      c.beginPath();
      c.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 8)
        c.lineTo(x, y + Math.sin(y / 13 + x / 117) * 3 + Math.sin(x / 48) * Math.sin(y / 10) * 1.6 + rand() * 0.9);
      c.lineWidth = 0.4 + rand() * 1.2;
      c.strokeStyle = rand() < 0.5 ? "#3b160f19" : "#ffdf9f19";
      c.stroke();
    }
    for (let y = 64; y < 512; y += 64) {
      c.fillStyle = "#38160755";
      c.fillRect(0, y, 1024, 1);
      c.fillStyle = "#ffc38344";
      c.fillRect(0, y + 1, 1024, 1);
    }
    grain(c, 11);
  });
}

export function plaster() {
  return texture(1024, 640, (c) => {
    const bg = c.createLinearGradient(0, 0, 0, 640);
    bg.addColorStop(0, "#304053");
    bg.addColorStop(0.37, "#75848b");
    bg.addColorStop(0.72, "#54636c");
    bg.addColorStop(1, "#182337");
    c.fillStyle = bg;
    c.fillRect(0, 0, 1024, 640);
    for (const x of [0, 1024]) {
      const g = c.createLinearGradient(x, 0, x ? 760 : 264, 0);
      g.addColorStop(0, "#11111b99");
      g.addColorStop(1, "#22233000");
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 640);
    }
    grain(c, 9);
  });
}

// Ilustração do desktop, desenhada em pixels na superfície curva do CRT.
export function desktop() {
  let shown = clock();
  const paint = (c: Pen) => {
    const rect = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
    const type = (t: string, x: number, y: number, size: number, col: string, strong = false) => {
      c.fillStyle = col;
      c.font = (strong ? "bold " : "") + size + "px Arial";
      c.fillText(t, x, y);
    };
    const window = (x: number, y: number, w: number, h: number) => {
      rect(x, y, w, h, "#0f1821");
      rect(x, y, w - 3, h - 3, "#7c8388");
      rect(x, y, w - 6, h - 6, "#fff");
      rect(x + 3, y + 3, w - 9, h - 9, "#c9c9c9");
    };
    const pc = (x: number, y: number) => {
      window(x, y, 54, 42);
      rect(x + 6, y + 6, 38, 25, "#091a32");
      rect(x + 9, y + 8, 33, 20, "#438bff");
      rect(x + 35, y + 11, 5, 7, "#a7e9fd");
      window(x + 15, y + 39, 25, 9);
      window(x + 2, y + 45, 52, 14);
    };
    const sky = c.createLinearGradient(0, 0, 680, 600);
    sky.addColorStop(0, "#096779");
    sky.addColorStop(0.5, "#128f91");
    sky.addColorStop(1, "#00646b");
    c.fillStyle = sky;
    c.fillRect(0, 0, 800, 600);
    pc(50, 47);
    type("Meu PC", 43, 127, 18, "#fff", true);
    rect(44, 154, 23, 10, "#fff0a1");
    rect(44, 161, 57, 38, "#b48e35");
    rect(43, 163, 57, 33, "#ffe178");
    type("Projetos", 37, 219, 18, "#fff", true);
    window(173, 143, 473, 292);
    rect(179, 149, 457, 42, "#121a8c");
    type("Portfólio.exe", 194, 179, 25, "white", true);
    window(600, 154, 32, 31);
    type("×", 606, 176, 23, "black", true);
    pc(211, 232);
    type("Higor Wilvert", 291, 267, 43, "#0b1323", true);
    type("Desenvolvedor full stack", 292, 301, 24, "#232331");
    rect(303, 336, 211, 69, "#101524");
    window(306, 339, 205, 63);
    c.setLineDash([3, 4]);
    c.strokeStyle = "#161616";
    c.lineWidth = 2;
    c.strokeRect(314, 347, 185, 43);
    type("Entrar", 365, 378, 29, "#111", true);
    c.setLineDash([]);
    rect(0, 537, 800, 63, "#bbbfc4");
    rect(0, 537, 800, 3, "white");
    window(23, 544, 131, 41);
    type("Iniciar", 70, 572, 23, "#10131a", true);
    ["#e64f2d", "#47973d", "#2171ca", "#ffcb21"].forEach((v, i) => rect(36 + (i % 2) * 14, 551 + Math.floor(i / 2) * 14, 12, 12, v));
    window(164, 544, 225, 41);
    type("Portfólio.exe", 190, 572, 21, "#141424", true);
    type(shown, 700, 572, 20, "#111");
    const glass = c.createRadialGradient(400, 300, 190, 400, 300, 495);
    glass.addColorStop(0, "#00142500");
    glass.addColorStop(0.85, "#00071544");
    glass.addColorStop(1, "#010415b0");
    c.fillStyle = glass;
    c.fillRect(0, 0, 800, 600);
    for (let y = 1; y < 600; y += 4) rect(0, y, 800, 1, "#07102242");
    c.fillStyle = "#d5f4ff12";
    c.beginPath();
    c.ellipse(220, 25, 565, 149, -0.18, 0, 7);
    c.fill();
  };
  const map = texture(800, 600, paint);
  return {
    map,
    // O relógio da barra de tarefas marca a hora de quem visita.
    refresh() {
      if (shown === clock()) return;
      shown = clock();
      paint((map.image as HTMLCanvasElement).getContext("2d")!);
      map.needsUpdate = true;
    },
  };
}
const clock = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function pointer() {
  return texture(64, 96, (c) => {
    c.scale(1.62, 1.28);
    c.translate(-465, -370);
    const arrow = new Path2D("M468 373 L468 426 L480 415 L491 438 L500 433 L489 412 L507 411Z");
    c.fillStyle = "#fff";
    c.strokeStyle = "#10131a";
    c.lineWidth = 3;
    c.fill(arrow);
    c.stroke(arrow);
  });
}

export function city() {
  // Máscara das janelas acesas, para elas apagarem e acenderem sem mexer no céu.
  const lights = texture(512, 512, (c) => c.fillRect(0, 0, 512, 512));
  const mask = (lights.image as HTMLCanvasElement).getContext("2d")!;
  mask.scale(0.5, 0.5);
  const map = texture(1024, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024);
    ["#11133e", "#303c87", "#b064a3", "#ffa05f", "#372c63"].forEach((color, i) => g.addColorStop(i * 0.24, color));
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 155; i++) {
      c.fillStyle = "#fff9";
      c.fillRect(rand() * 1024, rand() * 650, 2, 2);
    }
    c.fillStyle = "#ffefd1";
    c.beginPath();
    c.arc(330, 303, 73, 0, 7);
    c.fill();
    for (let layer = 0; layer < 3; layer++) {
      for (let x = 0; x < 1024;) {
        const w = 26 + rand() * 100,
          y = 580 + layer * 113 + rand() * 184;
        c.fillStyle = ["#514477", "#242658", "#101a38"][layer];
        c.fillRect(x, y, w, 510);
        mask.fillStyle = "#000"; // o prédio da frente cobre as janelas de trás
        mask.fillRect(x, y, w, 510);
        mask.fillStyle = "#fff";
        c.fillRect(x + w * 0.44, y - 27, 4, 34);
        for (let xx = x + 8; xx < x + w - 9; xx += 15)
          for (let yy = y + 10; yy < 1024; yy += 24) {
            const on = rand() < 0.19;
            c.fillStyle = on ? "#ffc673" : "#8994f922";
            c.fillRect(xx, yy, 8, 12);
            if (on) mask.fillRect(xx, yy, 8, 12);
          }
        x += w;
      }
    }
    grain(c, 9);
  });
  return { map, lights };
}

// Cartaz autoral: disco de acreção, halo gravitacional e montanhas de gelo.
export function cinema() {
  return texture(600, 920, (c) => {
    const space = c.createLinearGradient(0, 0, 0, 920);
    ["#030813", "#152439", "#587787", "#dbddd2", "#0b1a23"].forEach((v, i) => space.addColorStop(i * 0.25, v));
    c.fillStyle = space;
    c.fillRect(0, 0, 600, 920);
    for (let i = 0; i < 1800; i++) {
      c.fillStyle = "#fff9";
      c.fillRect(rand() * 600, rand() * 595, rand() * 2, rand() * 2);
    }
    c.save();
    c.translate(302, 373);
    c.rotate(-0.24);
    const halo = c.createRadialGradient(0, 0, 107, 0, 0, 288);
    ["#fffce3", "#ffb168", "#e16a1cb0", "#feb55833", "#ffaf6500"].forEach((v, i) => halo.addColorStop([0, 0.04, 0.13, 0.49, 1][i], v));
    c.fillStyle = halo;
    c.fillRect(-360, -360, 720, 720);
    c.fillStyle = "#070a11";
    c.beginPath();
    c.arc(0, 0, 108, 0, 7);
    c.fill();
    for (let i = 0; i < 140; i++) {
      c.strokeStyle = i % 3 ? "#ff9a491c" : "#fff4cf42";
      c.lineWidth = rand() * 3;
      c.beginPath();
      c.ellipse(0, 0, 101 + rand() * 56, 110 + rand() * 61, 0, Math.PI, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.ellipse(0, 0, 155 + rand() * 250, rand() * 26, 0, 0, Math.PI);
      c.stroke();
    }
    c.shadowColor = "#fff2b8";
    c.shadowBlur = 16;
    c.strokeStyle = "#fff9d7";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-390, 0);
    c.lineTo(390, 0);
    c.stroke();
    c.restore();
    for (let i = 0; i < 5; i++) {
      c.fillStyle = ["#bdd3dc", "#94adbd", "#648399", "#28455b", "#0a1a27"][i];
      c.beginPath();
      c.moveTo(0, 920);
      for (let j = 0; j <= 120; j++)
        c.lineTo(j * 5, 658 + i * 41 - 1.9 * Math.abs(j - 60) + 26 * Math.sin(i * 3 + j * 0.127) - rand() * 18);
      c.lineTo(600, 920);
      c.fill();
    }
    c.textAlign = "center";
    c.fillStyle = "#fff7df";
    c.font = "bold 22px Arial";
    c.fillText("C H R I S T O P H E R    N O L A N", 300, 58);
    c.font = "bold 57px Arial";
    c.fillText("I N T E R E S T E L A R", 300, 133, 547);
    c.font = "bold 18px monospace";
    c.fillText("I M A X    /    7 0 M M     •     2 0 1 4", 300, 874);
    grain(c, 19);
  });
}
