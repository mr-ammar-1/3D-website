import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useSetup } from "@/store/setupStore";
import type { AccessoryId } from "@/types/setup";
import { mats } from "../materials/library";
import { canvasTexture } from "../materials/textures";
import { live, powerOf, rig } from "../scene/live";
import { DESK, ROOM } from "../scene/layout";
import { seeded } from "../utils/random";
import { at, box, capsule, cushion, cyl, lathe, rbox, rod, shared, sphere, torus, tube, type V3 } from "../utils/geometry";

const TOP = DESK.top;

/** Eases accessories in and out; hidden ones cost nothing to draw. */
function Toggle({ id, pivot, deskBound = false, children }: { id: AccessoryId; pivot: V3; deskBound?: boolean; children: ReactNode }) {
  const outer = useRef<THREE.Group>(null);
  const ref = useRef<THREE.Group>(null);
  const amount = useRef(useSetup.getState().config.accessories[id] ? 1 : 0);
  useFrame((_, dt) => {
    if (outer.current && deskBound) {
      outer.current.position.y = pivot[1] + rig.deskLift;
    }
    const group = ref.current;
    if (!group) return;
    const goal = useSetup.getState().config.accessories[id] ? 1 : 0;
    amount.current = THREE.MathUtils.damp(amount.current, goal, 9, dt);
    if (Math.abs(amount.current - goal) < 0.002) amount.current = goal;
    group.visible = amount.current > 0.01;
    group.scale.setScalar(Math.max(0.001, amount.current));
  });
  const inverse: V3 = [-pivot[0], -pivot[1], -pivot[2]];
  return (
    <group ref={outer} position={pivot}>
      <group ref={ref}>
        <group position={inverse}>{children}</group>
      </group>
    </group>
  );
}

function Headphones() {
  const m = mats();
  const p: V3 = [0.74, TOP, -0.98];
  return (
    <Toggle id="headphones" pivot={p} deskBound>
      <group position={p} rotation={[0, -0.5, 0]}>
        <mesh geometry={shared("hp-stand", () => [
          lathe([[0, 0], [0.058, 0], [0.058, 0.006], [0.05, 0.012], [0.012, 0.016], [0.0065, 0.03], [0.0065, 0.2], [0, 0.2]]),
          rbox(0.05, 0.014, 0.022, 0.006, [0, 0.205, 0]),
        ])} material={m.metalGrey} castShadow />
        <mesh geometry={shared("hp-band", () => [
          tube([[-0.084, 0.11, 0], [-0.084, 0.165, 0], [-0.052, 0.212, 0], [0, 0.222, 0], [0.052, 0.212, 0], [0.084, 0.165, 0], [0.084, 0.11, 0]], 0.0062, 48, 8),
          cyl(0.039, 0.037, 0.022, [-0.088, 0.1, 0], [0, 0, Math.PI / 2], 32),
          cyl(0.037, 0.039, 0.022, [0.088, 0.1, 0], [0, 0, Math.PI / 2], 32),
        ])} material={m.black} castShadow />
        <mesh geometry={shared("hp-pads", () => [
          torus(0.027, 0.013, [-0.072, 0.1, 0], [0, Math.PI / 2, 0], 32),
          torus(0.027, 0.013, [0.072, 0.1, 0], [0, Math.PI / 2, 0], 32),
          cushion(0.11, 0.014, 0.034, 0.006, (v) => { v.y -= v.x ** 2 * 2.8; }, [0, 0.217, 0]),
        ])} material={m.fabricBlack} castShadow />
        <mesh geometry={shared("hp-led", () => [
          torus(0.024, 0.0014, [-0.1, 0.1, 0], [0, Math.PI / 2, 0], 32, Math.PI * 2, 6),
          torus(0.024, 0.0014, [0.1, 0.1, 0], [0, Math.PI / 2, 0], 32, Math.PI * 2, 6),
        ])} material={m.keyGlow} />
      </group>
    </Toggle>
  );
}

function Microphone() {
  const m = mats();
  const p: V3 = [1.06, TOP, -1.36];
  const elbow: V3 = [-0.06, 0.36, 0.12];
  const tip: V3 = [-0.44, 0.24, 0.36];
  return (
    <Toggle id="microphone" pivot={p} deskBound>
      <group position={p}>
        <mesh geometry={shared("mic-arm", () => [
          rbox(0.05, 0.03, 0.06, 0.006, [0, 0.008, 0]),
          cyl(0.013, 0.013, 0.06, [0, 0.045, 0]),
          rod([0.008, 0.07, 0], [elbow[0] + 0.008, elbow[1], elbow[2]], 0.005),
          rod([-0.008, 0.07, 0], [elbow[0] - 0.008, elbow[1], elbow[2]], 0.005),
          rod([elbow[0], elbow[1] + 0.008, elbow[2]], [tip[0], tip[1] + 0.008, tip[2]], 0.005),
          rod([elbow[0], elbow[1] - 0.008, elbow[2]], [tip[0], tip[1] - 0.008, tip[2]], 0.005),
          cyl(0.014, 0.014, 0.034, elbow, [Math.PI / 2, 0, 0.4]),
          cyl(0.01, 0.01, 0.03, tip, [Math.PI / 2, 0, 0]),
        ])} material={m.metalBlack} castShadow />
        <group position={tip} rotation={[0.25, -0.3, 0]}>
          <mesh geometry={shared("mic-body", () => [
            cyl(0.023, 0.021, 0.07, [0, -0.06, 0], undefined, 28),
            torus(0.037, 0.0035, [0, -0.05, 0], [Math.PI / 2, 0, 0], 36),
            ...[0, 1, 2, 3].map((i) => rod([Math.cos(i * 1.571) * 0.037, -0.05, Math.sin(i * 1.571) * 0.037], [Math.cos(i * 1.571 + 0.5) * 0.023, -0.06, Math.sin(i * 1.571 + 0.5) * 0.023], 0.0014)),
            cyl(0.006, 0.006, 0.04, [0, -0.012, 0]),
          ])} material={m.black} castShadow />
          <mesh geometry={shared("mic-grille", () => {
            const parts: THREE.BufferGeometry[] = [cyl(0.0195, 0.0205, 0.062, [0, -0.125, 0], undefined, 28), sphere(0.0195, [0, -0.156, 0])];
            for (let i = 0; i < 7; i++) parts.push(torus(0.0208, 0.0011, [0, -0.1 - i * 0.0085, 0], [Math.PI / 2, 0, 0], 32, Math.PI * 2, 5));
            return parts;
          })} material={m.metalGrey} castShadow />
          <mesh geometry={shared("mic-led", () => [torus(0.0228, 0.0016, [0, -0.0945, 0], [Math.PI / 2, 0, 0], 36, Math.PI * 2, 6)])} material={m.keyGlow} />
        </group>
      </group>
    </Toggle>
  );
}

function Speakers() {
  const m = mats();
  const spots: { x: number; yaw: number }[] = [{ x: -0.98, yaw: 0.28 }, { x: 0.94, yaw: -0.28 }];
  return (
    <Toggle id="speakers" pivot={[0, TOP, -1.38]} deskBound>
      {spots.map(({ x, yaw }) => (
        <group key={x} position={[x, TOP, -1.36]} rotation={[0, yaw, 0]}>
          <mesh geometry={shared("sp-box", () => [rbox(0.15, 0.24, 0.17, 0.012, [0, 0.126, 0], undefined, 3)])} material={m.charcoal} castShadow receiveShadow />
          <mesh geometry={shared("sp-face", () => [
            rbox(0.142, 0.23, 0.006, 0.003, [0, 0.126, 0.086]),
            torus(0.051, 0.006, [0, 0.088, 0.09], undefined, 44),
            torus(0.022, 0.004, [0, 0.188, 0.09], undefined, 32),
          ])} material={m.black} castShadow />
          <mesh geometry={shared("sp-cone", () => [
            lathe([[0.046, 0.012], [0.024, -0.004], [0.016, 0.0], [0.011, 0.007], [0, 0.009]], [0, 0.088, 0.081], [Math.PI / 2, 0, 0]),
            lathe([[0.019, 0.007], [0.012, 0.001], [0.008, 0.006], [0, 0.008]], [0, 0.188, 0.083], [Math.PI / 2, 0, 0]),
          ])} material={m.copper} />
          <mesh geometry={shared("sp-feet", () => [rbox(0.12, 0.008, 0.14, 0.003, [0, 0.004, 0])])} material={m.rubber} />
        </group>
      ))}
    </Toggle>
  );
}

/** Curved, tapered leaf blade pointing up +y from the origin. */
function leaf(length: number, width: number, bend: number): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(1, 1, 4, 10);
  const pos = geometry.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5;
    const u = pos.getX(i);
    const w = width * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.94)) ** 0.75;
    pos.setXYZ(i, u * w, t * length - t * t * bend * 0.35, t * t * bend + u * u * width * 0.55);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function foliage(seed: number, count: number, length: number, width: number, spread: number): THREE.BufferGeometry[] {
  const rnd = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const a = i * 2.39996 + rnd() * 0.4;
    const ring = i / count;
    const l = length * (0.6 + rnd() * 0.5);
    const blade = leaf(l, width * (0.75 + rnd() * 0.5), l * (0.1 + ring * spread));
    return at(blade, [Math.sin(a) * 0.02, 0, Math.cos(a) * 0.02], [0.05 + ring * 0.35, a, 0]);
  });
}

function Plants() {
  const m = mats();
  const desk: V3 = [0.98, TOP, -0.86];
  const floor: V3 = [-2.62, 0, -0.32];
  return (
    <>
      <Toggle id="plant" pivot={desk} deskBound>
        <group position={desk}>
          <mesh geometry={shared("pot-small", () => [lathe([[0, 0], [0.034, 0], [0.044, 0.07], [0.047, 0.074], [0.043, 0.078], [0.039, 0.07], [0, 0.068]])])} material={m.ceramic} castShadow />
          <mesh geometry={shared("leaves-small", () => foliage(3, 22, 0.15, 0.034, 0.8).map((g) => at(g, [0, 0.066, 0])))} material={m.leaf} castShadow />
        </group>
      </Toggle>
      <Toggle id="plant" pivot={floor}>
        <group position={floor}>
          <mesh geometry={shared("pot-large", () => [
            lathe([[0, 0.06], [0.12, 0.06], [0.16, 0.34], [0.17, 0.36], [0.155, 0.37], [0.145, 0.34], [0, 0.33]], undefined, undefined, 40),
            ...[0, 1, 2].map((i) => rod([Math.sin(i * 2.09) * 0.09, 0.07, Math.cos(i * 2.09) * 0.09], [Math.sin(i * 2.09) * 0.12, 0, Math.cos(i * 2.09) * 0.12], 0.01)),
          ])} material={m.terracotta} castShadow receiveShadow />
          <mesh geometry={shared("leaves-large", () => [
            ...foliage(11, 16, 0.85, 0.15, 0.55).map((g) => at(g, [0, 0.33, 0])),
            ...foliage(29, 9, 1.05, 0.12, 0.18).map((g) => at(g, [0, 0.33, 0])),
          ])} material={m.leafDeep} castShadow />
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.contact}>
            <planeGeometry args={[0.6, 0.6]} />
          </mesh>
        </group>
      </Toggle>
    </>
  );
}

function Lamp() {
  const m = mats();
  const light = useRef<THREE.SpotLight>(null);
  const aim = useRef<THREE.Object3D>(null);
  const p: V3 = [-1.06, TOP, -0.94];

  useFrame(() => {
    const on = useSetup.getState().config.accessories.lamp ? 1 : 0;
    if (!light.current) return;
    light.current.intensity = on * (0.6 + 1.9 * powerOf("ambient")) * live.sliders.ambient;
    if (aim.current && light.current.target !== aim.current) light.current.target = aim.current;
  });

  const elbow: V3 = [-0.02, 0.36, -0.16];
  const head: V3 = [0.24, 0.45, -0.05];
  return (
    <Toggle id="lamp" pivot={p} deskBound>
      <group position={p}>
        <mesh geometry={shared("lamp-arm", () => [
          lathe([[0, 0], [0.066, 0], [0.066, 0.01], [0.058, 0.018], [0, 0.02]], undefined, undefined, 40),
          cyl(0.011, 0.011, 0.04, [0, 0.035, 0]),
          rod([0, 0.05, 0], elbow, 0.0065),
          rod(elbow, head, 0.0065),
          sphere(0.013, elbow),
          sphere(0.012, head),
        ])} material={m.metalBlack} castShadow />
        <group position={head} rotation={[0.1, 0, 0.16]}>
          <mesh geometry={shared("lamp-shade", () => [
            lathe([[0.012, 0.03], [0.02, 0.026], [0.03, 0.004], [0.062, -0.052], [0.06, -0.052], [0.027, 0.002], [0.012, 0.02]], undefined, undefined, 36),
          ])} material={m.metalBlack} castShadow={false} />
          <mesh geometry={shared("lamp-bulb", () => [sphere(0.025, [0, -0.024, 0], [1, 0.8, 1])])} material={m.lampBulb} />
          <spotLight ref={light} position={[0, -0.04, 0]} color="#ffd9a3" angle={0.95} penumbra={0.9} distance={2.6} decay={1.7} intensity={0} />
          <object3D ref={aim} position={[0.06, -1, 0.02]} />
        </group>
        <mesh position={[0.3, 0.0045, -0.03]} rotation={[-Math.PI / 2, 0, 0]} material={m.washLamp} renderOrder={3}>
          <planeGeometry args={[0.6, 0.6]} />
        </mesh>
      </group>
    </Toggle>
  );
}

function books(x: number, y: number, z: number, seed: number, count: number): { a: THREE.BufferGeometry[]; b: THREE.BufferGeometry[]; c: THREE.BufferGeometry[] } {
  const rnd = seeded(seed);
  const out = { a: [] as THREE.BufferGeometry[], b: [] as THREE.BufferGeometry[], c: [] as THREE.BufferGeometry[] };
  let cursor = x;
  for (let i = 0; i < count; i++) {
    const t = 0.018 + rnd() * 0.02;
    const h = 0.16 + rnd() * 0.07;
    const target = [out.a, out.b, out.c][Math.floor(rnd() * 3)];
    target.push(rbox(t - 0.002, h, 0.13 + rnd() * 0.02, 0.003, [cursor + t / 2, y + h / 2, z]));
    cursor += t;
  }
  return out;
}

function Decor() {
  const m = mats();
  const z = ROOM.back + 0.13;
  const low = books(-2.82, 1.4375, z, 5, 7);
  const high = books(-1.98, 1.9375, z, 19, 8);
  const pick = (key: "a" | "b" | "c") => [...low[key], ...high[key]];
  return (
    <>
      <Toggle id="decor" pivot={[-1.6, 1.2, -1.5]}>
        <mesh geometry={shared("books-a", () => pick("a"))} material={m.bookA} castShadow />
        <mesh geometry={shared("books-b", () => pick("b"))} material={m.bookB} castShadow />
        <mesh geometry={shared("books-c", () => pick("c"))} material={m.bookC} castShadow />
        <mesh geometry={shared("decor-ceramic-wall", () => [
          // Vases on the shelves and console.
          lathe([[0, 0], [0.04, 0], [0.066, 0.06], [0.06, 0.12], [0.026, 0.17], [0.03, 0.2], [0.026, 0.2], [0.022, 0.172], [0, 0.16]], [-2.02, 1.4375, z]),
          lathe([[0, 0], [0.05, 0], [0.085, 0.07], [0.05, 0.14], [0.046, 0.14], [0, 0.12]], [-2.82, 0.5, ROOM.back + 0.22]),
        ])} material={m.ceramic} castShadow />
        <mesh geometry={shared("decor-metal", () => [
          // Orbit sculpture and a small monolith.
          torus(0.085, 0.006, [-2.68, 2.05, z], [0.4, 0.5, 0], 48),
          torus(0.062, 0.005, [-2.68, 2.05, z], [1.2, 0.2, 0.4], 44),
          sphere(0.026, [-2.68, 2.05, z]),
          cyl(0.004, 0.004, 0.06, [-2.68, 1.955, z]),
          cyl(0.05, 0.055, 0.012, [-2.68, 1.943, z]),
          rbox(0.05, 0.16, 0.05, 0.004, [-2.36, 1.52, z], [0, 0.5, 0]),
        ])} material={m.gold} castShadow />
        <mesh geometry={shared("decor-console", () => [
          // Amplifier and a game controller.
          rbox(0.42, 0.09, 0.28, 0.008, [-2.3, 0.546, ROOM.back + 0.22]),
          ...[-1, 1].map((s) => capsule(0.022, 0.05, [-1.86 + s * 0.05, 0.524, ROOM.back + 0.3], [1.2, 0, s * 0.35])),
          rbox(0.11, 0.03, 0.06, 0.013, [-1.86, 0.526, ROOM.back + 0.28]),
        ])} material={m.black} castShadow />
        <mesh geometry={shared("decor-knobs", () => [
          cyl(0.024, 0.024, 0.02, [-2.18, 0.546, ROOM.back + 0.368], [Math.PI / 2, 0, 0], 28),
          cyl(0.012, 0.012, 0.016, [-2.28, 0.546, ROOM.back + 0.366], [Math.PI / 2, 0, 0], 20),
          cyl(0.012, 0.012, 0.016, [-2.33, 0.546, ROOM.back + 0.366], [Math.PI / 2, 0, 0], 20),
        ])} material={m.metalGrey} castShadow />
        <mesh geometry={shared("decor-cube", () => [rbox(0.052, 0.052, 0.052, 0.008, [-2.42, 0.527, ROOM.back + 0.22], [0, 0.4, 0]), box(0.001, 0.001, 0.001, [-2.42, 0.527, ROOM.back + 0.22])])} material={m.ledA} />
      </Toggle>

      <Toggle id="decor" pivot={[-0.65, TOP, -0.9]} deskBound>
        {/* Mug, notebook and pen on the desk. */}
        <mesh geometry={shared("decor-mug", () => [
          lathe([[0, 0], [0.036, 0], [0.039, 0.09], [0.036, 0.09], [0.033, 0.008], [0, 0.008]], [-0.6, TOP, -0.8]),
          torus(0.024, 0.0055, [-0.642, TOP + 0.048, -0.8], undefined, 24),
        ])} material={m.ceramic} castShadow />
        <mesh geometry={shared("decor-notebook", () => [rbox(0.15, 0.012, 0.2, 0.003, [-0.72, TOP + 0.006, -0.98], [0, 0.22, 0])])} material={m.bookA} castShadow receiveShadow />
        <mesh geometry={shared("decor-pen", () => [rod([-0.76, TOP + 0.017, -0.92], [-0.66, TOP + 0.017, -1.03], 0.004)])} material={m.metalGrey} castShadow />
      </Toggle>
    </>
  );
}

function StreamDeck() {
  const m = mats();
  const p: V3 = [-0.46, TOP, -0.86];
  return (
    <Toggle id="streamDeck" pivot={p} deskBound>
      <group position={p} rotation={[0, 0.26, 0]}>
        <mesh
          geometry={shared("sd-stand", () => [
            rbox(0.118, 0.014, 0.088, 0.004, [0, 0.007, 0]),
            rbox(0.122, 0.082, 0.02, 0.006, [0, 0.046, -0.004], [-0.42, 0, 0]),
          ])}
          material={m.metalBlack}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={shared("sd-keys", () => {
            const parts: THREE.BufferGeometry[] = [];
            for (let row = 0; row < 3; row++) {
              for (let col = 0; col < 5; col++) {
                const kx = (col - 2) * 0.02;
                const ky = (1 - row) * 0.02;
                parts.push(rbox(0.015, 0.015, 0.006, 0.002, [kx, 0.047 + ky * 0.91, 0.006 - ky * 0.41], [-0.42, 0, 0]));
              }
            }
            return parts;
          })}
          material={m.keyGlow}
        />
      </group>
    </Toggle>
  );
}

function DeskClock() {
  const m = mats();
  const p: V3 = [0, TOP, -1.16];
  const lastDraw = useRef(-1);

  const texture = useMemo(
    () =>
      canvasTexture(256, 72, (ctx, w, h) => {
        ctx.fillStyle = "#08090c";
        ctx.fillRect(0, 0, w, h);
      }),
    [],
  );

  const faceMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: texture,
        toneMapped: false,
      }),
    [texture],
  );
  const textureRef = useRef(texture);

  useEffect(
    () => () => {
      faceMat.dispose();
      texture.dispose();
    },
    [faceMat, texture],
  );

  useFrame(({ clock }) => {
    const tick = Math.floor(clock.elapsedTime * 2);
    if (tick === lastDraw.current) return;
    lastDraw.current = tick;
    const tex = textureRef.current;
    const canvas = tex.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const power = powerOf("desk");
    ctx.fillStyle = "#06070a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (power > 0.15) {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const colon = now.getSeconds() % 2 === 0 ? ":" : " ";
      ctx.globalAlpha = Math.min(1, power);
      ctx.fillStyle = `#${live.zones.desk.getHexString()}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "600 40px ui-monospace, Menlo, Consolas, monospace";
      ctx.fillText(`${hh}${colon}${mm}`, canvas.width / 2, canvas.height / 2 + 2);
      ctx.globalAlpha = 1;
    }
    tex.needsUpdate = true;
  });

  return (
    <Toggle id="clock" pivot={p} deskBound>
      <group position={p}>
        <mesh
          geometry={shared("clock-body", () => [
            rbox(0.21, 0.05, 0.042, 0.008, [0, 0.026, 0], [-0.14, 0, 0]),
            rbox(0.18, 0.006, 0.036, 0.002, [0, 0.003, 0.002]),
          ])}
          material={m.metalBlack}
          castShadow
          receiveShadow
        />
        <mesh position={[0, 0.027, 0.0215]} rotation={[-0.14, 0, 0]} material={faceMat}>
          <planeGeometry args={[0.175, 0.036]} />
        </mesh>
      </group>
    </Toggle>
  );
}

export function Accessories() {
  return (
    <group>
      <Headphones />
      <Microphone />
      <Speakers />
      <StreamDeck />
      <DeskClock />
      <Plants />
      <Lamp />
      <Decor />
    </group>
  );
}
