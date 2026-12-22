import * as T from "three";
import { group, ball, mesh, contact, solid, texture, label, disk, type Parent, type Point } from "./kit";
import { lit } from "./lit";
import type { Models } from "./models";

// Os mesmos números de scripts/cadu.mjs: altura da coleira e centro da cabeça.
const NECK: Point = [0, 0.605, -0.01], SKULL: Point = [0, 0.8, 0.04];

function bed(dog: Parent) {
  contact(dog, 0, 0.003, 0, 1.28, 1.2);
  const rim = mesh(dog, solid("#2f5a66", 0.95), new T.TorusGeometry(0.385, 0.082, 14, 48), 0, 0.083, 0);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1, 0.95, 1);
  ball(dog, solid("#e8d3b4", 0.98), 0, 0.07, 0, 0.365, 0.08, 0.345, 32);
  const seam = mesh(dog, solid("#e6c48e", 0.8), new T.TorusGeometry(0.385, 0.006, 5, 48), 0, 0.166, 0);
  seam.rotation.x = Math.PI / 2;
  seam.scale.y = 0.95;
  contact(dog, 0, 0.15, 0.02, 0.8, 0.72, 0.6);
}

// Olho pintado: castanho bem escuro, mais claro embaixo, com um brilho.
function eyeball() {
  const map = texture(128, 128, (c) => {
    c.fillStyle = "#1c0f0d";
    c.fillRect(0, 0, 128, 128);
    const iris = c.createRadialGradient(64, 88, 6, 64, 70, 46);
    iris.addColorStop(0, "#8a4a26");
    iris.addColorStop(0.55, "#4a2415");
    iris.addColorStop(1, "#1c0f0d");
    c.fillStyle = iris;
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#0b0607";
    c.beginPath();
    c.arc(64, 62, 25, 0, 7);
    c.fill();
    c.fillStyle = "#fff";
    c.beginPath();
    c.ellipse(76, 44, 10, 10, 0, 0, 7);
    c.fill();
    c.beginPath();
    c.arc(50, 80, 4, 0, 7);
    c.fill();
  });
  const shape = new T.SphereGeometry(1, 24, 16), { position, uv } = shape.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) * 0.5 + 0.5, position.getY(i) * 0.5 + 0.5);
  return { shape, look: lit({ map, roughness: 0.16, emissive: "#ffffff", emissiveIntensity: 0.35 }) };
}

export function cadu(root: Parent, models: Models) {
  const dog = group(root, 1.773, 0, 0.488, "dog");
  dog.rotation.y = -0.99;
  bed(dog);
  const coat = solid("#ffffff", 0.78);
  coat.color.setRGB(1.16, 1.19, 1.25); // segura o branco do pelo debaixo da luz quente
  mesh(dog, coat, models.body, 0, 0, 0);
  const gold = solid("#eeb44f", 0.42, 0.25);
  const tag = group(dog, 0, 0.5, 0.17);
  tag.rotation.x = -0.12;
  mesh(tag, gold, new T.TorusGeometry(0.009, 0.0024, 6, 18), 0, 0.036, -0.002);
  disk(tag, gold, 0, 0, 0, 0.034, 0.006);
  label(tag, 0, -0.002, 0.0042, 0.05, 0.018, "CADU", "#5a3717");

  // A cabeça gira no centro da coleira, que esconde a emenda.
  const head = group(dog, ...NECK);
  head.userData.live = true;
  // A cor do pelo já vem na malha; o material fica preto para não somar de novo.
  const shade = models.head.attributes.color.clone(), { r, g, b } = coat.color;
  for (let i = 0; i < shade.count; i++) shade.setXYZ(i, shade.getX(i) * r, shade.getY(i) * g, shade.getZ(i) * b);
  models.head.setAttribute("tint", shade);
  mesh(head, lit({ color: "#000", roughness: 0.78 }, { fur: new T.Vector3(0, SKULL[1] - NECK[1], SKULL[2] - NECK[2]) }), models.head, 0, 0, 0);
  mesh(head, solid("#ffffff", 0.5), models.tongue, 0, 0, 0);
  const face = group(head, 0, SKULL[1] - NECK[1], SKULL[2] - NECK[2]);
  mesh(face, solid("#ffffff", 0.55), models.nose, 0, -0.012, 0.285);

  const rim = solid("#4a2f2e", 0.7), { shape, look } = eyeball();
  const eyes: T.Object3D[] = [], ears: T.Object3D[] = [];
  for (const s of [-1, 1]) {
    const eye = group(face, s * 0.0755, 0.07, 0.146);
    eye.rotation.set(-0.3, s * 0.5, 0, "YXZ");
    eye.userData.live = true;
    ball(eye, rim, 0, 0, -0.004, 0.0255, 0.0235, 0.0125, 20);
    mesh(eye, look, shape, 0, 0, 0).scale.set(0.0218, 0.02, 0.0145);
    eyes.push(eye);

    const ear = group(face, s * 0.084, 0.108, -0.02);
    ear.userData.live = true;
    mesh(ear, coat, models.ear, 0, 0, 0);
    ears.push(ear);
  }
  const tail = group(dog, 0.06, 0.2, -0.2);
  tail.userData.live = true;
  mesh(tail, coat, models.tail, 0, 0, 0);

  let joy = 0, wanted = 0, held = 0, wag = 0, blink = 0, nextBlink = 2;
  const aim = new T.Vector2(), gaze = new T.Vector2(), local = new T.Vector3(), center = new T.Vector3(...SKULL);
  const ease = (rate: number, dt: number) => 1 - Math.exp(-dt * rate);
  function pose() {
    const glad = joy * joy * (3 - 2 * joy);
    head.rotation.set(gaze.y - 0.15 - glad * 0.06, gaze.x, 0.05 + glad * 0.2, "YXZ");
    const shut = Math.sin(Math.min(1, blink) * Math.PI);
    eyes.forEach((eye) => (eye.scale.y = 1 - shut * 0.9));
    ears.forEach((ear, i) => {
      const s = i ? 1 : -1;
      ear.rotation.set(-0.06, s * 0.3, -s * (0.2 - glad * 0.1), "ZYX");
    });
    tail.rotation.set(-0.1, -1.1 + Math.sin(wag) * (0.12 + glad * 0.4), 0);
  }
  pose();
  return {
    // Acompanha o visitante com a cabeça, dentro do que um pescoço alcança.
    look(point: T.Vector3) {
      dog.worldToLocal(local.copy(point)).sub(center);
      aim.set(
        T.MathUtils.clamp(Math.atan2(local.x, local.z), -0.32, 0.32),
        T.MathUtils.clamp(-Math.atan2(local.y, Math.hypot(local.x, local.z)) * 0.6, -0.1, 0.08),
      );
    },
    // Carinho: inclina a cabeça, levanta as orelhas e abana o rabo. Depois volta sozinho.
    pet() {
      wanted = 1;
      held = 2.2;
    },
    calm() {
      wanted = 0;
    },
    update(t: number, dt: number, still: boolean) {
      gaze.lerp(aim, still ? 1 : ease(3, dt));
      held -= dt;
      if (held < 0) wanted = 0;
      joy = still ? 0 : joy + (wanted - joy) * ease(wanted ? 5 : 2.4, dt);
      if (still) return pose();
      wag += dt * (3 + joy * 14);
      if (t > nextBlink) {
        blink = 1;
        nextBlink = t + 2.4 + Math.random() * 3.5;
      }
      blink = Math.max(0, blink - dt * 5);
      pose();
    },
  };
}
