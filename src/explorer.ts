import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function createExplorer(scene: T.Scene) {
  const root = new T.Group();
  scene.add(root);
  const coat = 0xca5023,
    denim = 0x203247,
    leather = 0x502e22,
    skin = 0xc3855e,
    teal = 0x155855,
    gold = 0xffbd51;
  function part(
    parent: T.Group,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, 2, 0.055),
      new T.MeshStandardMaterial({ color: c }),
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  }
  part(root, coat, 0, 1.12, 0, 0.47, 0.58, 0.31);
  part(root, coat, 0, 1.38, 0.05, 0.51, 0.18, 0.41);
  part(root, skin, 0, 1.56, 0, 0.32, 0.34, 0.31);
  part(root, leather, 0, 1.59, 0.09, 0.35, 0.29, 0.19);
  part(root, teal, 0, 1.74, 0, 0.39, 0.23, 0.4);
  part(root, teal, 0, 1.67, 0, 0.42, 0.1, 0.43);
  part(root, gold, 0.11, 1.67, -0.217, 0.07, 0.07, 0.012);
  part(root, teal, 0, 1.14, 0.23, 0.39, 0.46, 0.19);
  part(root, leather, 0, 1, 0.33, 0.34, 0.17, 0.06);
  part(root, gold, 0, 1.21, 0.33, 0.09, 0.07, 0.02);
  const limbs = [-1, 1].map((s) => {
    part(root, denim, s * 0.07, 1.56, -0.157, 0.034, 0.05, 0.014);
    part(root, leather, s * 0.16, 1.21, 0, 0.055, 0.44, 0.35);
    const leg = new T.Group(),
      arm = new T.Group();
    root.add(leg, arm);
    leg.position.set(s * 0.12, 0.88, 0);
    arm.position.set(s * 0.295, 1.33, 0);
    part(leg, denim, 0, -0.38, 0, 0.197, 0.82, 0.224);
    part(leg, leather, 0, -0.79, -0.046, 0.21, 0.18, 0.33);
    part(arm, coat, 0, -0.215, 0, 0.165, 0.535, 0.224);
    part(arm, skin, 0, -0.525, 0, 0.14, 0.16, 0.16);
    return { leg, arm, s };
  });
  let phase = 0,
    stride = 0;
  return {
    root,
    update(delta: T.Vector3, dt: number) {
      const distance = Math.hypot(delta.x, delta.z);
      phase += distance * 4.2;
      stride = T.MathUtils.damp(
        stride,
        Math.min(0.8, (distance / Math.max(dt, 0.001)) * 0.16),
        16,
        dt,
      );
      if (distance > 0.0001) {
        const angle = Math.atan2(-delta.x, -delta.z) - root.rotation.y;
        root.rotation.y +=
          Math.atan2(Math.sin(angle), Math.cos(angle)) *
          (1 - Math.exp(-16 * dt));
      }
      root.position.y += Math.abs(Math.sin(phase)) * stride * 0.09;
      for (const { leg, arm, s } of limbs) {
        leg.rotation.x = s * stride * Math.sin(phase);
        arm.rotation.x = -leg.rotation.x * 0.83;
      }
    },
  };
}
