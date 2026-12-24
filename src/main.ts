import { createExplorer } from "./explorer";
import * as T from "three";
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(70, 1, 0.04, 110);
camera.rotation.order = "YXZ";
const renderer = new T.WebGLRenderer({ antialias: true });
document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
onresize = resize;
resize();
scene.background = new T.Color(0xbce1f1);
scene.fog = new T.Fog(0xdcebea, 18, 65);
scene.add(new T.HemisphereLight(0xfff5e5, 0xffdfc5, 1.7));
const sun = new T.DirectionalLight(0xffe2af, 3);
sun.position.set(-14, 11, 8);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -13,
  right: 13,
  top: 13,
  bottom: -13,
  near: 0.1,
  far: 45,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.018;
scene.add(sun);
const oak = 0xb47a4d,
  dark = 0x493126,
  cream = 0xf5ebd7,
  green = 0x34625b,
  iron = 0x263331,
  clay = 0xc85d37;
const cube = new T.BoxGeometry(),
  mats = new Map<number, T.MeshStandardMaterial>();
type Block = {
  x: number;
  z: number;
  w: number;
  d: number;
  y: number;
  h: number;
};
const blocks: Block[] = [];
function box(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  solid = false,
) {
  if (!mats.has(color)) mats.set(color, new T.MeshStandardMaterial({ color }));
  const m = new T.Mesh(cube, mats.get(color));
  m.position.set(x, y + h / 2, z);
  m.scale.set(w, h, d);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  if (solid) blocks.push({ x, y, z, w, h, d });
  return m;
}
function wall(...a: Parameters<typeof box>) {
  return box(
    ...(a.slice(0, 7) as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ]),
    true,
  );
}
let seed = 82;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
box(0, -0.22, 0, 120, 0.18, 120, 0x789657);
for (let i = 0; i < 85; i++) {
  const a = i * 2.4,
    r = 13 + rand() * 31,
    x = r * Math.sin(a),
    z = r * Math.cos(a),
    h = 3 + rand() * 6;
  box(x, -0.1, z, 0.35, h, 0.35, dark);
  for (let j = 0; j < 3; j++) {
    const tree = new T.Mesh(
      new T.ConeGeometry(h * (0.34 - j * 0.065), h * 0.66, 8),
      new T.MeshLambertMaterial({ color: [0x255445, 0x39735a, 0x50825c][j] }),
    );
    tree.position.set(x, h * (0.53 + j * 0.21), z);
    scene.add(tree);
  }
}
for (let i = 0; i < 48; i++) {
  const z = -5.875 + i * 0.25,
    c = [0xc68f62, 0xc99870, 0xd3a178, 0xc59269][i % 4];
  box(0, -0.15, z, 14, 0.15, 0.248, c);
  box(4, 2.99, z, 6, 0.21, 0.248, c);
}
box(0, 6.4, 0, 14.8, 0.25, 12.8, cream);
for (let z = -6; z <= 6; z += 2) box(0, 6.1, z, 14, 0.31, 0.2, dark);
// Tall windows with mullions and sills
for (const x of [-7, 7])
  for (const y of [0, 3.2]) {
    wall(x, y, 0, 0.22, 0.66, 12, cream);
    wall(x, y + 2.76, 0, 0.22, 0.44, 12, cream);
    for (let z = -6; z <= 6; z += 2)
      wall(x, y + 0.66, z, 0.22, 2.1, 0.13, dark);
    box(x, y + 0.63, 0, 0.42, 0.08, 12, oak);
  }
wall(0, 0, -6, 14, 6.4, 0.2, green);
for (const s of [-1, 1]) {
  wall(s * 3.9, 0, 6, 6.2, 6.4, 0.2, cream);
  for (let i = 0; i < 9; i++)
    box(s * (1 + i * 0.24), 0, 5.86, 0.09, 6.4, 0.1, oak);
}
wall(0, 2.45, 6, 1.6, 3.95, 0.2, cream);
wall(1, 0, -2.4, 0.18, 3, 7.2, cream);
wall(1, 0, 4.4, 0.18, 3, 3.2, cream);
wall(1, 2.45, 2, 0.18, 0.55, 1.6, cream);
const doors = [
  { x: 0, z: 6, side: false },
  { x: 1, z: 2, side: true },
].map(({ x, z, side }) => {
  const panel = box(x, 0, z, side ? 0.12 : 1.6, 2.44, side ? 1.6 : 0.12, dark);
  const knob = box(
    x + (side ? 0 : 0.58),
    1.06,
    z + (side ? 0.58 : 0),
    side ? 0.25 : 0.09,
    0.09,
    side ? 0.09 : 0.25,
    0xffc05c,
  );
  return { x, z, side, panel, knob, open: false, t: 0 };
});
for (let i = 0; i < 10; i++)
  box(0, -0.13, 6.55 + i * 1.13, 2.4, 0.13, 1.09, 0xb1a895);
// Stair flight and loft guard
for (let i = 0; i < 18; i++) {
  const x = -5 + (i + 0.5) / 3,
    y = ((i + 1) * 3.2) / 18;
  box(x, 0, -4, 0.334, y, 1.8, oak);
  box(x - 0.014, y - 0.045, -4, 0.36, 0.045, 1.86, dark);
  for (const z of [-4.9, -3.1]) wall(x, y, z, 0.045, 1, 0.05, iron);
}
for (const z of [-4.9, -3.1])
  box(-2, 2.64, z, 6.8, 0.09, 0.11, dark).rotation.z = Math.atan2(3.2, 6);
for (const [z, d] of [
  [1.45, 9.1],
  [-5.45, 1.1],
]) {
  wall(1, 4.15, z, 0.12, 0.09, d, dark);
  for (let i = 0; i < d / 0.25; i++)
    box(1, 3.2, z - d / 2 + i * 0.25, 0.04, 1, 0.04, iron);
}
function rug(x: number, y: number, z: number, w: number, d: number) {
  box(x, y, z, w, 0.022, d, clay);
  for (const s of [-1, 1])
    for (const off of [0.12, 0.22])
      box(x, y + 0.022, z + s * (d / 2 - off), w, 0.004, 0.045, cream);
  for (let i = -2; i <= 2; i++)
    box(x + (i * w) / 6, y + 0.023, z, 0.39, 0.006, 0.39, 0xe9a562).rotation.y =
      0.785;
}
rug(-3.6, 0, 1.25, 4.7, 3.7);
wall(-5.56, 0.12, 1.25, 1.17, 0.42, 3.6, green);
box(-6, 0.52, 1.25, 0.3, 0.65, 3.6, green);
for (const z of [0.15, 1.25, 2.35])
  box(-5.47, 0.53, z, 0.91, 0.15, 1.06, 0x668e79);
for (const z of [-0.48, 2.98]) box(-5.53, 0.4, z, 1.2, 0.46, 0.2, green);
for (const z of [0.1, 2.4])
  box(-5.68, 0.68, z, 0.25, 0.55, 0.59, 0xf6b954).rotation.z = 0.24;
wall(-3.54, 0.4, 1.25, 1.1, 0.11, 2, dark);
box(-3.54, 0.03, 1.25, 0.69, 0.38, 1.55, oak);
box(-3.5, 0.51, 1, 0.5, 0.07, 0.36, cream);
wall(0.69, 0, -0.22, 0.45, 0.65, 2.45, oak);
box(0.85, 0.96, -0.22, 0.1, 1.3, 2.32, iron);
function plant(x: number, y: number, z: number) {
  wall(x, y, z, 0.48, 0.58, 0.48, clay);
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    const leaf = box(
      x + 0.23 * Math.cos(a),
      y + 0.42,
      z + 0.23 * Math.sin(a),
      0.19,
      0.58 + rand() * 0.64,
      0.12,
      i % 2 ? green : 0x558348,
    );
    leaf.rotation.set(0, -a, -0.55, "YXZ");
  }
}
plant(-6.3, 0, 4.6);
plant(0.38, 0, 4.99);
plant(6, 3.2, -4.9);
plant(6, 0, 4.9);
// Study, bookcase and loft bed
wall(4, 0, -5.58, 4, 2.65, 0.55, dark);
for (let j = 0; j < 5; j++)
  for (let i = 0; i < 26; i++)
    box(
      2.18 + i * 0.145,
      0.12 + j * 0.5,
      -5.3,
      0.125,
      0.24 + rand() * 0.21,
      0.32,
      [cream, green, clay, oak][Math.floor(rand() * 4)],
    );
rug(4, 0, -1, 4, 4);
wall(4, 0.76, -1.7, 2.8, 0.11, 1.15, oak);
for (const x of [2.85, 5.15]) box(x, 0, -1.7, 0.12, 0.76, 1, iron);
wall(4, 0, -2.8, 0.7, 0.5, 0.7, green);
box(4, 0.5, -3.1, 0.7, 0.62, 0.12, green);
box(4, 0.87, -1.7, 0.86, 0.04, 0.54, iron);
box(4, 0.9, -1.45, 0.86, 0.54, 0.04, iron);
rug(4, 3.2, 2, 4.5, 5);
wall(4, 3.2, 3.6, 3, 0.42, 3.8, dark);
box(4, 3.62, 3.6, 2.98, 0.36, 3.77, cream);
box(4, 3.96, 3, 3.02, 0.16, 2.62, green);
for (const x of [3.27, 4.73]) box(x, 3.98, 4.87, 1.24, 0.2, 0.7, cream);
for (const [x, y, z] of [
  [-3.6, 3.4, 1.25],
  [4, 2.15, -1.7],
  [4, 5, -1],
]) {
  const top = y < 3 ? 3 : 6.4;
  box(x, y, z, 0.035, top - y, 0.035, iron);
  box(x, y, z, 0.82, 0.32, 0.82, oak);
  const bulb = new T.PointLight(0xffbb75, 9, 7);
  bulb.position.set(x, y - 0.2, z);
  scene.add(bulb);
}

const keys = new Set<string>(),
  p = new T.Vector3();
const explorer = createExplorer(scene);
let third = true,
  boom = 3.45;
// Sweep against padded world bounds, including the moving door panels.
scene.updateMatrixWorld();
const panels = doors.map((d) => d.panel);
const bounds = scene.children
  .filter(
    (m) =>
      m instanceof T.Mesh &&
      m.geometry === cube &&
      !panels.includes(m as (typeof panels)[number]),
  )
  .map((m) => new T.Box3().setFromObject(m).expandByScalar(0.09));
const dynamic = panels.map(() => new T.Box3());
const ray = new T.Ray(),
  hit = new T.Vector3();
function follow(dt: number, delta: T.Vector3) {
  explorer.root.position.copy(p).y -= 1.62;
  explorer.update(delta, dt);
  if (!third) {
    explorer.root.visible = false;
    camera.position.copy(p);
    return;
  }
  ray.origin.copy(p).y -= 0.37;
  ray.direction.set(0, 0, 1).applyQuaternion(camera.quaternion);
  panels.forEach((m, i) => dynamic[i].setFromObject(m).expandByScalar(0.09));
  let limit = 3.45;
  for (const list of [bounds, dynamic])
    for (const b of list) {
      if (ray.intersectBox(b, hit))
        limit = Math.min(limit, hit.distanceTo(ray.origin) - 0.035);
    }
  boom = Math.max(0.06, Math.min(limit, T.MathUtils.damp(boom, limit, 6, dt)));
  ray.at(boom, camera.position);
  explorer.root.visible = boom > 0.59;
}

const label = document.querySelector("#room")!,
  hint = document.querySelector<HTMLElement>("#hint")!,
  look = document.querySelector("#look")!;
function reset() {
  p.set(-1.55, 1.62, 3.55);
  explorer.root.rotation.y = 0.31;
  camera.rotation.set(-0.23, 0.31, 0, "YXZ");
}
reset();
function nearby() {
  return doors.find((d) => Math.hypot(p.x - d.x, p.z - d.z) < 2 && p.y < 2);
}
onkeydown = (e) => {
  keys.add(e.code);
  if (e.code === "KeyV" && !e.repeat) third = !third;
  if (e.code === "KeyR") reset();
  const door = nearby();
  if (e.code === "KeyE" && !e.repeat && door) door.open = !door.open;
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => keys.clear();
renderer.domElement.onclick = () =>
  renderer.domElement.requestPointerLock()?.catch(() => {
    look.textContent = "Use arrow keys";
  });
document.onpointerlockchange = () => {
  look.textContent = document.pointerLockElement
    ? "Esc release mouse"
    : "Click to look around";
  keys.clear();
};
onmousemove = (e) => {
  if (document.pointerLockElement) {
    camera.rotation.y -= e.movementX * 0.002;
    camera.rotation.x -= e.movementY * 0.002;
  }
};
function move(x: number, z: number) {
  if (Math.abs(x) > 11 || Math.abs(z) > 11) return;
  const loft = p.y > 4.3;
  const stair = z >= -4.9 && z <= -3.1 && x >= -5 && x <= 1;
  const y = stair
    ? ((x + 5) * 3.2) / 6
    : loft && x >= 1 && x < 7 && Math.abs(z) < 6
      ? 3.2
      : 0;
  if (Math.abs(y + 1.62 - p.y) > 0.15) return;
  if (
    blocks.some(
      (b) =>
        y < b.y + b.h &&
        y + 1.8 > b.y &&
        Math.abs(x - b.x) < b.w / 2 + 0.23 &&
        Math.abs(z - b.z) < b.d / 2 + 0.23,
    )
  )
    return;
  if (
    y < 2 &&
    doors.some(
      (d) =>
        d.t < 0.98 &&
        Math.abs(x - d.x) < (d.side ? 0.3 : 1) &&
        Math.abs(z - d.z) < (d.side ? 1 : 0.3),
    )
  )
    return;
  p.set(x, y + 1.62, z);
}
const axis = (a: string, b: string) =>
  Number(keys.has(a)) - Number(keys.has(b));
let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.08, (now - last) / 1000);
  last = now;
  camera.rotation.y += axis("ArrowLeft", "ArrowRight") * dt * 1.85;
  camera.rotation.x = T.MathUtils.clamp(
    camera.rotation.x + axis("ArrowUp", "ArrowDown") * dt * 1.5,
    -1.42,
    1.42,
  );
  for (const d of doors) {
    if (
      p.y < 2 &&
      Math.abs(p.x - d.x) < (d.side ? 0.32 : 1) &&
      Math.abs(p.z - d.z) < (d.side ? 1 : 0.32)
    )
      d.open = true;
    const prev = d.t;
    d.t = T.MathUtils.clamp(prev + dt * (d.open ? 2 : -2), 0, 1);
    for (const m of [d.panel, d.knob])
      m.position[d.side ? "z" : "x"] += (d.t - prev) * 1.68;
  }
  const v = new T.Vector3(axis("KeyD", "KeyA"), 0, axis("KeyS", "KeyW"))
    .normalize()
    .applyAxisAngle(new T.Vector3(0, 1, 0), camera.rotation.y)
    .multiplyScalar(dt * (keys.has("ShiftLeft") ? 5 : 2.8));
  const before = p.clone();
  const n = Math.ceil(v.length() / 0.06);
  for (let i = 0; i < n; i++) {
    move(p.x + v.x / n, p.z);
    move(p.x, p.z + v.z / n);
  }
  const d = nearby();
  hint.hidden = !d;
  if (d) hint.textContent = d.open ? "E · Close door" : "E · Open door";
  label.textContent =
    Math.abs(p.x) > 7 || Math.abs(p.z) > 6
      ? "Garden"
      : p.y > 4.81
        ? "Loft bedroom"
        : p.y > 1.63
          ? "Staircase"
          : p.x > 1
            ? "Study"
            : "Great room";
  follow(dt, p.clone().sub(before));
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
