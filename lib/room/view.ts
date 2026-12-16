import * as T from "three";
import { batch, dispose, group } from "./kit";
import { setup } from "./setup";
import { bedroom } from "./bedroom";
import { finish } from "./finish";
import { cadu } from "./cadu";

export const views = {
  pc: [0, -0.17],
  racing: [0, 0.158],
  ufc: [0.706, 0.039],
  padel: [0.54, 0.048],
  court: [1.212, -0.024],
  dog: [1.066, -0.475],
  photo: [-0.435, -0.346],
  lamp: [-0.464, -0.137],
  music: [-0.83, -0.225],
  movie: [-0.733, 0.042],
  record: [-0.565, 0.018],
  fight: [0.88, 0.001],
  uno: [-0.58, 0.14],
};
export type Subject = keyof typeof views;

export async function assets() {
  return Promise.all(
    ["cadu.webp", "uno.svg", "ufc.svg"].map(async (name) => {
      const img = new Image();
      img.src = "/room/" + name;
      await img.decode().catch(() => undefined);
      return img;
    }),
  );
}
function lighting(scene: T.Scene, renderer: T.WebGLRenderer) {
  scene.add(new T.HemisphereLight(0xf9e6db, 0x889acf, 0.84));
  const lamp = new T.PointLight(0xffbe75, 1.23, 2.01, 1.8);
  lamp.position.set(-0.698, 1.134, -0.091);
  const moon = new T.PointLight(0x82afff, 3.46, 3.65, 1.8);
  moon.position.set(-1.79, 1.48, 0.82);
  const overhead = new T.PointLight(0xffb363, 2.14, 3.14, 1.75);
  overhead.position.set(1.25, 2.14, 0.32);
  const tube = new T.PointLight(0x69ebff, 0.113, 1.14, 1.5);
  tube.position.set(0, 1.075, 0.231);
  const fill = new T.DirectionalLight(0xbdd1ff, 0.86);
  fill.position.set(-1.8, 3.12, 1.68);
  fill.castShadow = true;
  fill.shadow.mapSize.setScalar(innerWidth > 760 ? 1536 : 1024);
  Object.assign(fill.shadow.camera, { left: -3.6, right: 3.6, bottom: -3.55, top: 3.55, near: 0.4, far: 9 });
  fill.shadow.normalBias = 0.005;
  fill.shadow.bias = -0.0003;
  const bounce = new T.DirectionalLight(0xffeee0, 0.57);
  bounce.position.set(0.5, 1.4, 2);
  scene.add(lamp, moon, overhead, tube, fill, bounce);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  return lamp;
}

export function createRoom(
  canvas: HTMLCanvasElement,
  images: HTMLImageElement[],
  returning: boolean,
  select: (id: Subject | null) => void,
  hover: (id: Subject | null) => void,
) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return;
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.016, 10);
  const world = group(scene);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const lamp = lighting(scene, renderer);
  bedroom(world, images[1], images[2]);
  const switchLamp = setup(world, images[0]);
  const head = cadu(world);
  batch(world);
  const effects = finish(renderer, camera);
  const ray = new T.Raycaster(),
    coords = new T.Vector2();
  let width = 0,
    height = 0,
    baseFov = 55;
  let [yaw, pitch] = views.pc,
    targetYaw = yaw,
    targetPitch = pitch;
  let scale = 1,
    zoom = 1,
    tilt = 0,
    nod = 0;
  let frame = 0,
    last = 0,
    transition = 0,
    entering = false;
  let pointing = 0;
  let startYaw = 0,
    startPitch = 0,
    startZoom = 1;
  let drag: { id: number; x: number; y: number; angle: number; pitch: number; moved: boolean } | null = null;

  function draw(now: number) {
    frame = 0;
    const dt = T.MathUtils.clamp((now - last) / 1000, 0, 0.085);
    last = now;
    const k = motion.matches ? 1 : 1 - Math.exp(-dt * (drag ? 26 : 8));
    yaw += (targetYaw - yaw) * k;
    pitch += (targetPitch - pitch) * k;
    scale += (zoom - scale) * k;
    tilt += (nod - tilt) * k;
    head.rotation.z = tilt;
    const diff = Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) + Math.abs(zoom - scale) + Math.abs(nod - tilt);
    let t = entering ? 1 : 0;
    if (transition) {
      const progress = motion.matches ? 1 : Math.min(1, (now - transition) / 750);
      const smooth = progress * progress * (3 - 2 * progress);
      t = entering ? smooth : 1 - smooth;
      if (progress === 1) transition = 0;
    }
    camera.position.set(0, 1.425 - 0.313 * t, 1.55 - 1.33 * t);
    camera.rotation.set((entering ? startPitch : pitch) * (1 - t), -(entering ? startYaw : yaw) * (1 - t), 0, "YXZ");
    camera.fov = baseFov * (entering ? startZoom : scale) * (1 - t) + 49 * t;
    camera.updateProjectionMatrix();
    effects.draw(scene);
    if (transition || (!entering && diff > 0.0005)) request();
  }
  function request() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    baseFov = T.MathUtils.clamp(58 / Math.pow(camera.aspect / 1.65, 0.27), 49, 77);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8, Math.sqrt(1950000 / (width * height))));
    renderer.setSize(width, height, false);
    effects.resize();
    request();
  }
  function hit(e: PointerEvent) {
    coords.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2);
    ray.setFromCamera(coords, camera);
    const pick = ray
      .intersectObject(world)
      .find((item) => !(item.object instanceof T.Sprite) && !((item.object as T.Mesh).material as T.Material)?.transparent);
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
        cancelAnimationFrame(pointing);
        pointing = requestAnimationFrame(() => hover(hit(e)));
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
    nod = 0;
    request();
  }
  function up(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return;
    if (e.type === "pointerup" && !drag.moved) select(hit(e));
    drag = null;
  }
  const leave = () => {
    cancelAnimationFrame(pointing);
    hover(null);
  };
  const size = new ResizeObserver(resize);
  size.observe(canvas);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("lostpointercapture", up);
  canvas.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", request);
  resize();
  if (returning && !motion.matches) transition = performance.now();
  cancelAnimationFrame(frame);
  draw(performance.now());
  return {
    light(on: boolean) {
      lamp.intensity = on ? 1.23 : 0;
      switchLamp(on);
      request();
    },
    focus(id: Subject) {
      if (entering) return;
      [targetYaw, targetPitch] = views[id];
      if (id === "dog" && camera.aspect < 0.7) targetYaw = 1.129;
      zoom =
        id === "pc"
          ? 1
          : id === "dog"
            ? (camera.aspect < 0.7 ? 0.91 : 0.79)
            : id === "racing"
              ? Math.min(1, 0.92 / camera.aspect + 0.11)
              : ["record", "ufc", "uno", "padel", "movie"].includes(id)
                ? 0.54
                : 0.69;
      nod = id === "dog" ? (nod > 0 ? -0.125 : 0.115) : 0;
      request();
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
      size.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pointing);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", request);
      effects.dispose();
      dispose(scene);
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
