import * as T from "three";
import { audioState, getAnalyser } from "@/lib/audio";
import { batch, dispose, group, type Life } from "./kit";
import { setup } from "./setup";
import { bedroom } from "./bedroom";
import { finish } from "./finish";
import { cadu } from "./cadu";
import { loadModels } from "./models";

export const views = {
  pc: [0, -0.17],
  racing: [0, 0.158],
  ufc: [0.706, 0.039],
  padel: [0.54, 0.048],
  court: [1.212, -0.024],
  dog: [1.05, -0.44],
  photo: [-0.435, -0.346],
  lamp: [-0.464, -0.137],
  music: [-0.83, -0.225],
  movie: [-0.733, 0.042],
  record: [-0.565, 0.018],
  fight: [0.88, 0.001],
  uno: [-0.58, 0.14],
};
export type Subject = keyof typeof views;

const AWAKE = 3; // segundos
const coarse = () => matchMedia("(pointer: coarse)").matches;

export async function assets() {
  const [models, ...images] = await Promise.all([
    loadModels(),
    ...["cadu.webp", "uno.svg", "ufc.svg"].map(async (name) => {
      const img = new Image();
      img.src = "/room/" + name;
      await img.decode().catch(() => undefined);
      return img;
    }),
  ]);
  return { models, images };
}

function lighting(scene: T.Scene, renderer: T.WebGLRenderer) {
  const sky = new T.HemisphereLight(0xb9c6ff, 0x6b4a3a, 0.42);
  // A luminária é a luz principal da mesa e faz sombra de verdade.
  const lamp = new T.SpotLight(0xffb46a, 7, 3.4, 1.12, 0.75, 1.7);
  lamp.position.set(-0.722, 1.155, -0.14);
  lamp.target.position.set(-0.26, 0.2, 0.06);
  lamp.castShadow = true;
  lamp.shadow.mapSize.setScalar(1024);
  lamp.shadow.camera.near = 0.04;
  lamp.shadow.camera.far = 3.4;
  lamp.shadow.radius = 5;
  lamp.shadow.bias = -0.0012;
  lamp.shadow.normalBias = 0.006;
  const moon = new T.PointLight(0x7ea2ff, 3.9, 3.6, 1.7);
  moon.position.set(-1.74, 1.5, 0.86);
  const overhead = new T.PointLight(0xffb978, 3.3, 3.5, 1.7);
  overhead.position.set(1.12, 2.16, 0.62);
  const fill = new T.DirectionalLight(0xe2e4ff, 0.82);
  fill.position.set(-1.8, 3.12, 1.68);
  fill.castShadow = true;
  fill.shadow.mapSize.setScalar(coarse() ? 1024 : 2048);
  Object.assign(fill.shadow.camera, { left: -3.6, right: 3.6, bottom: -3.55, top: 3.55, near: 0.4, far: 9 });
  fill.shadow.normalBias = 0.012;
  fill.shadow.bias = -0.0004;
  fill.shadow.radius = 3;
  const bounce = new T.DirectionalLight(0xffe3c8, 0.85);
  bounce.position.set(-0.3, 1.5, 2.6);
  bounce.target.position.set(0.4, 0.7, 0);
  scene.add(sky, lamp, lamp.target, moon, overhead, fill, bounce, bounce.target);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  return (on: boolean) => void (lamp.intensity = on ? 7 : 0);
}

const breath = () => new Promise((next) => setTimeout(next));
export async function createRoom(
  canvas: HTMLCanvasElement,
  { models, images }: Awaited<ReturnType<typeof assets>>,
  returning: boolean,
  select: (id: Subject | null) => void,
  hover: (id: Subject | null) => void,
) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
  renderer.debug.checkShaderErrors = false; // a checagem obriga a página a esperar a placa de vídeo
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.016, 10);
  const world = group(scene);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = coarse();
  const life: Life = { ticks: [], pokes: {} };
  const switchLight = lighting(scene, renderer);
  bedroom(world, images[1], images[2], life);
  await breath();
  const { switchLamp, cursor } = setup(world, images[0], models, life);
  await breath();
  const dog = cadu(world, models);
  batch(world);
  await breath();
  // O céu da janela, a fumaça, a poeira e o cordão de luz não seguram a abertura: entram logo depois.
  const later: [T.Object3D, T.Object3D][] = [];
  world.traverse((o) => {
    if (o instanceof T.InstancedMesh || (o as T.Mesh).material instanceof T.ShaderMaterial) later.push([o, o.parent!]);
  });
  later.forEach(([o]) => o.removeFromParent());
  const effects = finish(renderer, camera);
  const ready = effects.prepare(scene);
  // Enquanto a placa monta os materiais, as imagens já vão subindo, em levas para o botão seguir respondendo.
  const prints = new Set<T.Texture>();
  world.traverse((o) => {
    const map = ((o as T.Mesh).material as T.MeshBasicMaterial | undefined)?.map;
    if (map) prints.add(map);
  });
  let sent = 0;
  for (const map of prints) {
    renderer.initTexture(map);
    if (++sent % 6 === 0) await breath();
  }
  await ready;
  const ray = new T.Raycaster(),
    coords = new T.Vector2(),
    lean = new T.Vector2(),
    seen = new T.Vector3();
  let width = 0,
    height = 0,
    baseFov = 55;
  let [yaw, pitch] = views.pc,
    targetYaw = yaw,
    targetPitch = pitch;
  let scale = 1,
    zoom = 1;
  // O corpo acompanha o mouse alguns centímetros. É o que dá profundidade ao quarto.
  let leanX = 0,
    leanY = 0,
    leanToX = 0,
    leanToY = 0;
  let frame = 0,
    last = 0,
    clock = 0,
    transition = 0,
    entering = false;
  // Tempo de vida que resta ao ambiente. Cada interação renova; depois tudo desacelera e o desenho para.
  let awake = 0,
    subject: Subject = "pc",
    lastHover = 0;
  let pointing = 0;
  let startYaw = 0,
    startPitch = 0,
    startZoom = 1;
  let bass = 0,
    average = 0;
  const spectrum = new Uint8Array(64);
  let drag: { id: number; x: number; y: number; angle: number; pitch: number; moved: boolean } | null = null;

  function listen(dt: number) {
    const analyser = getAnalyser();
    let level = 0;
    if (analyser && audioState().playing) {
      analyser.getByteFrequencyData(spectrum);
      level = (spectrum[1] + spectrum[2] + spectrum[3]) / 765;
    }
    average += (level - average) * (1 - Math.exp(-dt * 1.6));
    const hit = T.MathUtils.clamp((level - average) * 4.5, 0, 1);
    bass += (hit - bass) * (1 - Math.exp(-dt * (hit > bass ? 26 : 7)));
  }
  const moving = () =>
    Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) + Math.abs(zoom - scale) + Math.abs(leanToX - leanX) + Math.abs(leanToY - leanY) > 0.0006;

  function draw(now: number) {
    frame = 0;
    const busy = Boolean(drag || transition || moving());
    // A 120 Hz, só o que o visitante move usa todos os quadros. O resto fica em 60,
    // e no celular os enfeites da mesa ficam em 30.
    if (!busy && last && now - last < (touch && subject === "pc" ? 30 : 12)) return request();
    const dt = T.MathUtils.clamp((now - last) / 1000, 0, 0.05);
    last = now;
    const playing = audioState().playing;
    awake = subject === "dog" || (subject === "music" && playing) ? AWAKE : Math.max(0, awake - dt);
    const pulse = motion.matches ? 0 : dt * T.MathUtils.smoothstep(awake, 0, 1.4);
    clock += pulse;
    const k = motion.matches ? 1 : 1 - Math.exp(-dt * (drag ? 26 : 7));
    yaw += (targetYaw - yaw) * k;
    pitch += (targetPitch - pitch) * k;
    scale += (zoom - scale) * k;
    const drift = 1 - Math.exp(-dt * 4);
    leanX += (leanToX - leanX) * drift;
    leanY += (leanToY - leanY) * drift;
    let t = entering ? 1 : 0;
    if (transition) {
      const progress = motion.matches ? 1 : Math.min(1, (now - transition) / 750);
      const smooth = progress * progress * (3 - 2 * progress);
      t = entering ? smooth : 1 - smooth;
      if (progress === 1) transition = 0;
    }
    const sway = motion.matches ? 0 : 1 - t;
    const sx = (leanX + Math.sin(clock * 0.37) * (touch ? 0.011 : 0.004)) * sway;
    const sy = (leanY + Math.sin(clock * 0.53) * (touch ? 0.007 : 0.003)) * sway;
    const heading = -(entering ? startYaw : yaw) * (1 - t);
    camera.position.set(Math.cos(heading) * sx, 1.425 - 0.313 * t + sy, 1.55 - 1.33 * t - Math.sin(heading) * sx);
    camera.rotation.set((entering ? startPitch : pitch) * (1 - t) - sy * 0.42, heading + sx * 0.42, 0, "YXZ");
    camera.fov = baseFov * (entering ? startZoom : scale) * (1 - t) + 49 * t;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    listen(dt);
    const moment = { t: clock, dt: pulse, bass, playing, lean: lean.set(leanX, leanY) };
    for (const tick of life.ticks) tick(moment);
    if (touch) seen.copy(camera.position);
    else {
      ray.setFromCamera(coords, camera);
      ray.ray.at(1.35, seen);
    }
    dog.look(seen);
    dog.update(clock, dt, motion.matches);
    effects.draw(scene);
    if (transition || moving() || (!motion.matches && awake > 0)) request();
  }
  function request() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function stir() {
    awake = AWAKE;
    if (!frame) last = performance.now() - 16; // depois de parado, o relógio recomeça sem salto
    request();
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    baseFov = T.MathUtils.clamp(58 / Math.pow(camera.aspect / 1.65, 0.27), 49, 77);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt((touch ? 1000000 : 2100000) / (width * height))));
    renderer.setSize(width, height, false);
    effects.resize();
    request();
  }
  function hit(e: PointerEvent) {
    coords.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2);
    ray.setFromCamera(coords, camera);
    const pick = ray
      .intersectObject(world)
      .find((item) => !((item.object as T.Mesh).material as T.Material)?.transparent);
    cursor(pick?.object.name === "glass" && pick.uv ? pick.uv : null);
    let o: T.Object3D | null = pick?.object ?? null;
    while (o) {
      if (o.name in views) return o.name as Subject;
      o = o.parent;
    }
    return null;
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || entering) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: yaw, pitch, moved: false };
    canvas.setPointerCapture(e.pointerId);
    hover(null);
  }
  function move(e: PointerEvent) {
    if (!e.isPrimary || entering) return;
    if (!drag) {
      if (e.pointerType === "mouse") {
        leanToX = (e.clientX / width - 0.5) * 0.15;
        leanToY = (0.5 - e.clientY / height) * 0.075;
        stir();
        window.clearTimeout(pointing);
        pointing = window.setTimeout(() => {
          lastHover = performance.now();
          hover(hit(e));
        }, Math.max(0, 70 - performance.now() + lastHover));
      }
      return;
    }
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) select(null);
    drag.moved = true;
    const factor = 1.78 / Math.min(height, Math.max(460, width));
    targetYaw = T.MathUtils.clamp(drag.angle - dx * factor, -1.015, 1.22);
    targetPitch = T.MathUtils.clamp(drag.pitch + dy * factor, -0.56, 0.233);
    zoom = 1;
    dog.calm();
    subject = "pc";
    stir();
  }
  function up(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return;
    if (e.type === "pointerup" && !drag.moved) select(hit(e));
    drag = null;
  }
  const leave = () => {
    window.clearTimeout(pointing);
    leanToX = leanToY = 0;
    request();
    hover(null);
  };
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", stir);
  resize();
  if (returning && !motion.matches) transition = performance.now();
  cancelAnimationFrame(frame);
  awake = AWAKE;
  draw(performance.now());
  let gone = false;
  (async () => {
    for (const [o, parent] of later) {
      await effects.prepare(scene, o);
      if (gone) return;
      parent.add(o);
      stir();
    }
  })();
  return {
    light(on: boolean) {
      switchLight(on);
      switchLamp(on);
      stir();
    },
    focus(id: Subject) {
      if (entering) return;
      subject = id;
      [targetYaw, targetPitch] = views[id];
      if (id === "dog" && camera.aspect < 0.7) targetYaw = 1.129;
      zoom =
        id === "pc"
          ? 1
          : id === "dog"
            ? (camera.aspect < 0.7 ? 0.8 : 0.66)
            : id === "racing"
              ? Math.min(1, 0.92 / camera.aspect + 0.11)
              : ["record", "ufc", "uno", "padel", "movie"].includes(id)
                ? 0.54
                : 0.69;
      if (id === "dog") dog.pet();
      else dog.calm();
      if (!motion.matches) life.pokes[id]?.();
      stir();
    },
    enter() {
      entering = true;
      startYaw = yaw;
      startPitch = pitch;
      startZoom = scale;
      transition = performance.now();
      request();
    },
    dispose() {
      gone = true;
      size.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(pointing);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", stir);
      effects.dispose();
      dispose(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
