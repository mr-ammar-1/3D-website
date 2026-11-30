import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { applyExplode, type ExplodeId } from "../animations/explodedView";
import { mats } from "../materials/library";
import { decal } from "../materials/views";
import { rig } from "../scene/live";
import { at, box, cyl, extrude, rbox, rod, shared, torus, tube, type V3 } from "../utils/geometry";
import { Fan, rotorGeometry, useSpin } from "./Fan";

/*
 * Case space: origin at the centre of the base, +z front, -x glass side.
 * Board-mounted parts are modelled facing +z, then turned to face -x.
 */
const FACE_GLASS: V3 = [0, -Math.PI / 2, 0];
const BOARD: V3 = [0.09, 0.285, -0.065];

export function Part({ id, children }: { id: ExplodeId; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) applyExplode(ref.current, id);
  });
  return <group ref={ref}>{children}</group>;
}

function Decal({ text, size, position, rotation, fg = "#d8dbe2", bg = null, px }: {
  text: string;
  size: [number, number];
  position: V3;
  rotation?: V3;
  fg?: string;
  bg?: string | null;
  px?: [number, number];
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={decal(text, fg, bg, ...(px ?? [256, 64]))} transparent={!bg} roughness={0.6} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
}

function Motherboard() {
  const m = mats();
  return (
    <group position={BOARD} rotation={FACE_GLASS}>
      <mesh geometry={shared("mb-pcb", () => [rbox(0.245, 0.272, 0.005, 0.002, [0, 0, 0])])} material={m.pcb} castShadow receiveShadow />
      <mesh
        geometry={shared("mb-traces", () => {
          const parts: THREE.BufferGeometry[] = [];
          for (let i = 0; i < 9; i++) {
            parts.push(box(0.0009, 0.075, 0.0006, [0.018 + i * 0.0026, 0.05, 0.0028]));
            parts.push(box(0.052, 0.0008, 0.0006, [0.02, -0.02 - i * 0.0024, 0.0028]));
          }
          return parts;
        })}
        material={m.pcbTrace}
      />
      <mesh
        geometry={shared("mb-sinks", () => {
          const parts = [
            rbox(0.036, 0.155, 0.032, 0.006, [-0.102, 0.052, 0.018]),
            rbox(0.1, 0.028, 0.026, 0.005, [-0.028, 0.114, 0.015]),
            rbox(0.066, 0.06, 0.01, 0.005, [0.074, -0.072, 0.007]),
            rbox(0.1, 0.022, 0.008, 0.003, [-0.04, -0.028, 0.006]),
            rbox(0.1, 0.022, 0.008, 0.003, [-0.04, -0.088, 0.006]),
            rbox(0.1, 0.022, 0.008, 0.003, [-0.04, -0.12, 0.006]),
          ];
          for (let i = 0; i < 9; i++) parts.push(box(0.1, 0.0016, 0.004, [-0.028, 0.103 + i * 0.0028, 0.029]));
          for (let i = 0; i < 6; i++) parts.push(box(0.037, 0.002, 0.004, [-0.102, 0.0 + i * 0.02, 0.034]));
          return parts;
        })}
        material={m.metalDark}
        castShadow
      />
      <mesh
        geometry={shared("mb-slots", () => {
          const parts = [
            rbox(0.11, 0.008, 0.009, 0.002, [-0.04, -0.055, 0.007]),
            rbox(0.11, 0.008, 0.009, 0.002, [-0.04, -0.104, 0.007]),
            rbox(0.012, 0.054, 0.012, 0.002, [0.117, 0.05, 0.008]),
            rbox(0.026, 0.012, 0.012, 0.002, [-0.1, 0.129, 0.008]),
          ];
          for (let i = 0; i < 4; i++) parts.push(rbox(0.0052, 0.142, 0.008, 0.0015, [0.046 + i * 0.0105, 0.05, 0.006]));
          for (let i = 0; i < 4; i++) parts.push(rbox(0.012, 0.013, 0.012, 0.002, [0.116, -0.03 - i * 0.016, 0.008]));
          return parts;
        })}
        material={m.slot}
      />
      <mesh
        geometry={shared("mb-metal", () => {
          const parts = [rbox(0.056, 0.062, 0.005, 0.002, [-0.024, 0.05, 0.005]), rbox(0.04, 0.044, 0.004, 0.001, [-0.024, 0.05, 0.009])];
          for (const [x, y] of [[-0.112, 0.126], [0.112, 0.126], [-0.112, -0.126], [0.112, -0.126], [0.112, 0.0]]) parts.push(cyl(0.0035, 0.0035, 0.004, [x, y, 0.004], [Math.PI / 2, 0, 0], 10));
          for (let i = 0; i < 8; i++) parts.push(cyl(0.003, 0.003, 0.009, [-0.062 + i * 0.0104, 0.089, 0.007], [Math.PI / 2, 0, 0], 12));
          for (let i = 0; i < 6; i++) parts.push(cyl(0.003, 0.003, 0.009, [-0.072, 0.012 + i * 0.0105, 0.007], [Math.PI / 2, 0, 0], 12));
          for (let i = 0; i < 5; i++) parts.push(cyl(0.0035, 0.0035, 0.01, [0.03 + i * 0.011, -0.124, 0.007], [Math.PI / 2, 0, 0], 12));
          return parts;
        })}
        material={m.metalGrey}
      />
      <mesh
        geometry={shared("mb-led", () => [
          rbox(0.003, 0.13, 0.003, 0.001, [-0.083, 0.052, 0.032]),
          at(rbox(0.046, 0.0025, 0.003, 0.001), [0.074, -0.072, 0.0125], [0, 0, 0.7]),
        ])}
        material={m.ledPc}
      />
      <Decal text="DUSKVORA" size={[0.07, 0.016]} position={[-0.04, -0.028, 0.0105]} />
    </group>
  );
}

function Ram() {
  const m = mats();
  return (
    <group position={BOARD} rotation={FACE_GLASS}>
      <mesh
        geometry={shared("ram-body", () =>
          [0, 1, 2, 3].flatMap((i) => [
            rbox(0.0066, 0.134, 0.034, 0.0016, [0.046 + i * 0.0105, 0.05, 0.027]),
            rbox(0.0074, 0.09, 0.012, 0.0012, [0.046 + i * 0.0105, 0.05, 0.026]),
          ]),
        )}
        material={m.metalDark}
        castShadow
      />
      <mesh
        geometry={shared("ram-glow", () => [0, 1, 2, 3].map((i) => rbox(0.0064, 0.13, 0.008, 0.0022, [0.046 + i * 0.0105, 0.05, 0.0475])))}
        material={m.ramGlow}
      />
      <mesh
        geometry={shared("ram-gold", () => [0, 1, 2, 3].map((i) => box(0.0014, 0.128, 0.006, [0.046 + i * 0.0105, 0.05, 0.0085])))}
        material={m.gold}
      />
    </group>
  );
}

function Cooler() {
  const m = mats();
  return (
    <group position={BOARD} rotation={FACE_GLASS}>
      <group position={[-0.024, 0.05, 0.012]}>
        <mesh geometry={shared("cooler-plate", () => [cyl(0.027, 0.027, 0.006, [0, 0, 0.002], [Math.PI / 2, 0, 0], 40)])} material={m.copper} />
        <mesh
          geometry={shared("cooler-body", () => [
            cyl(0.0335, 0.0335, 0.034, [0, 0, 0.022], [Math.PI / 2, 0, 0], 48),
            cyl(0.0305, 0.0325, 0.005, [0, 0, 0.0415], [Math.PI / 2, 0, 0], 48),
            rbox(0.086, 0.012, 0.004, 0.002, [0, 0, 0.007], [0, 0, 0.78]),
            rbox(0.086, 0.012, 0.004, 0.002, [0, 0, 0.007], [0, 0, -0.78]),
            cyl(0.0075, 0.0075, 0.016, [0.04, 0.01, 0.022], [0, 0, Math.PI / 2], 16),
            cyl(0.0075, 0.0075, 0.016, [0.04, -0.01, 0.022], [0, 0, Math.PI / 2], 16),
          ])}
          material={m.blackGloss}
          castShadow
        />
        <mesh geometry={shared("cooler-ring", () => [torus(0.0312, 0.0018, [0, 0, 0.0436], undefined, 60, Math.PI * 2, 8)])} material={m.ledPc} />
        <mesh position={[0, 0, 0.0445]}>
          <circleGeometry args={[0.028, 48]} />
          <meshStandardMaterial color="#0a0b0e" roughness={0.18} metalness={0.3} />
        </mesh>
        <Decal text="31°" size={[0.036, 0.018]} px={[128, 64]} position={[0, 0.002, 0.0448]} fg="#ffffff" />
      </group>
    </group>
  );
}

const GPU_LENGTH = 0.284;
const GPU_HEIGHT = 0.118;
const GPU_FANS = [-0.091, 0, 0.091];

function GpuRotor({ x, speed }: { x: number; speed: number }) {
  const ref = useSpin(speed);
  const m = mats();
  return (
    <group position={[x, 0, 0.016]} scale={[0.78, 0.78, 0.7]}>
      <mesh ref={ref} geometry={rotorGeometry(11)} material={m.fanFrame} />
      <mesh geometry={shared("gpu-hub", () => [torus(0.0165, 0.0014, [0, 0, 0.0098], undefined, 36, Math.PI * 2, 6)])} material={m.ledPc} />
    </group>
  );
}

function Gpu() {
  const m = mats();
  return (
    <group position={[-0.048, 0.188, -0.026]} rotation={FACE_GLASS}>
      <mesh
        geometry={shared("gpu-shroud", () => {
          const L = GPU_LENGTH / 2;
          const H = GPU_HEIGHT / 2;
          const c = 0.018;
          const shape = new THREE.Shape();
          shape.moveTo(-L, -H);
          shape.lineTo(L - c, -H);
          shape.lineTo(L, -H + c);
          shape.lineTo(L, H);
          shape.lineTo(-L + c, H);
          shape.lineTo(-L, H - c);
          GPU_FANS.forEach((x) => {
            const hole = new THREE.Path();
            hole.absarc(x, 0, 0.0435, 0, Math.PI * 2, true);
            shape.holes.push(hole);
          });
          return [
            extrude(shape, 0.012, 0.002, [0, 0, 0.011], undefined, 32),
            // Angular ribs between the fans.
            ...[-0.0455, 0.0455].map((x) => rbox(0.004, GPU_HEIGHT - 0.012, 0.006, 0.0015, [x, 0, 0.024], [0, 0, 0.14])),
            rbox(GPU_LENGTH, 0.006, 0.034, 0.002, [0, GPU_HEIGHT / 2 - 0.002, -0.006]),
            rbox(GPU_LENGTH, 0.006, 0.034, 0.002, [0, -GPU_HEIGHT / 2 + 0.002, -0.006]),
          ];
        })}
        material={m.gpuShell}
        castShadow
      />
      <mesh
        geometry={shared("gpu-fins", () => {
          const parts: THREE.BufferGeometry[] = [];
          for (let i = 0; i < 46; i++) parts.push(box(0.0012, GPU_HEIGHT - 0.014, 0.026, [-GPU_LENGTH / 2 + 0.012 + i * 0.0058, 0, -0.008]));
          parts.push(box(GPU_LENGTH - 0.02, GPU_HEIGHT - 0.02, 0.003, [0, 0, -0.014]));
          return parts;
        })}
        material={m.metalGrey}
      />
      <mesh
        geometry={shared("gpu-back", () => [
          rbox(GPU_LENGTH, GPU_HEIGHT, 0.003, 0.0012, [0, 0, -0.025]),
          rbox(0.003, GPU_HEIGHT + 0.012, 0.05, 0.001, [-GPU_LENGTH / 2 - 0.004, 0, -0.004]),
          rbox(0.03, 0.012, 0.014, 0.002, [0.07, GPU_HEIGHT / 2 + 0.004, -0.008]),
        ])}
        material={m.metalBlack}
        castShadow
      />
      <mesh geometry={shared("gpu-pipes", () => [-0.03, -0.01, 0.01, 0.03].map((y) => rod([GPU_LENGTH / 2 - 0.02, y, -0.012], [GPU_LENGTH / 2 + 0.006, y, -0.012], 0.0032)))} material={m.copper} />
      <mesh geometry={shared("gpu-contacts", () => [box(0.09, 0.008, 0.0016, [-0.06, -GPU_HEIGHT / 2 - 0.004, -0.02])])} material={m.gold} />
      <mesh
        geometry={shared("gpu-led", () => [
          rbox(GPU_LENGTH - 0.05, 0.003, 0.004, 0.0012, [0.01, GPU_HEIGHT / 2 - 0.003, 0.0235]),
          ...GPU_FANS.map((x) => torus(0.0432, 0.0013, [x, 0, 0.0245], undefined, 48, Math.PI * 2, 6)),
        ])}
        material={m.ledPc}
      />
      {GPU_FANS.map((x, i) => (
        <GpuRotor key={x} x={x} speed={i === 1 ? -1.25 : 1.25} />
      ))}
      <Decal text="NX 9000" size={[0.05, 0.0115]} position={[0.108, -GPU_HEIGHT / 2 + 0.0085, 0.0262]} />
    </group>
  );
}

function Psu() {
  const m = mats();
  return (
    <group position={[0.005, 0.084, -0.135]}>
      <mesh geometry={shared("psu-body", () => [rbox(0.15, 0.085, 0.15, 0.004, [0, 0, 0])])} material={m.metalBlack} castShadow />
      <mesh
        geometry={shared("psu-grill", () => {
          const parts: THREE.BufferGeometry[] = [];
          for (let r = 1; r <= 5; r++) parts.push(torus(0.0115 * r, 0.0012, [0, 0.044, 0], [Math.PI / 2, 0, 0], 40, Math.PI * 2, 6));
          parts.push(box(0.12, 0.0016, 0.004, [0, 0.0435, 0], [0, 0.78, 0]), box(0.12, 0.0016, 0.004, [0, 0.0435, 0], [0, -0.78, 0]));
          parts.push(rbox(0.026, 0.02, 0.004, 0.002, [0.04, 0, -0.076]), rbox(0.012, 0.016, 0.004, 0.002, [0.0, 0, -0.076]));
          return parts;
        })}
        material={m.metalGrey}
      />
      <mesh
        geometry={shared("psu-cables", () => {
          const parts: THREE.BufferGeometry[] = [rbox(0.1, 0.05, 0.008, 0.002, [0, 0, 0.076])];
          for (let i = 0; i < 6; i++) {
            const y = -0.018 + i * 0.0068;
            parts.push(tube([[0.02, y, 0.078], [0.03, y, 0.1 + i * 0.004], [0.052, y + 0.02, 0.118], [0.058, 0.07 + y, 0.12]], 0.0026, 20, 6));
          }
          return parts;
        })}
        material={m.sleeve}
      />
      <Decal text="1000 W" size={[0.1, 0.028]} position={[-0.0756, 0.004, 0]} rotation={[0, -Math.PI / 2, 0]} fg="#f1f2f5" />
    </group>
  );
}

function Storage() {
  const m = mats();
  return (
    <group position={[0.0, 0.086, 0.085]}>
      <mesh
        geometry={shared("ssd-cage", () => [
          rbox(0.1, 0.004, 0.112, 0.001, [0, -0.042, 0]),
          rbox(0.1, 0.004, 0.112, 0.001, [0, 0.042, 0]),
          rbox(0.1, 0.084, 0.003, 0.001, [0, 0, 0.055]),
        ])}
        material={m.metalDark}
        castShadow
      />
      <mesh geometry={shared("ssd", () => [-0.036, 0.008].map((x) => rbox(0.009, 0.07, 0.1, 0.002, [x, 0, 0])))} material={m.metalGrey} castShadow />
      <mesh geometry={shared("ssd-face", () => [rbox(0.001, 0.05, 0.078, 0.0004, [-0.041, 0, 0])])} material={m.blackGloss} />
      <Decal text="4 TB" size={[0.06, 0.026]} px={[160, 64]} position={[-0.0418, 0.004, 0]} rotation={[0, -Math.PI / 2, 0]} fg="#f1f2f5" />
    </group>
  );
}

/** Pump outlet and radiator inlet, in case space, when assembled. */
const PUMP: V3[] = [[0.054, 0.345, -0.049], [0.054, 0.325, -0.049]];
const INLET: V3[] = [[0.034, 0.436, 0.152], [-0.02, 0.436, 0.152]];

/** Coolant lines, re-routed as the pump and radiator move apart. */
function CoolantLines({ pump, radiator }: { pump: React.RefObject<THREE.Group | null>; radiator: React.RefObject<THREE.Group | null> }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const last = useRef(-1);
  const m = mats();
  const curves = useMemo(
    () => [0, 1].map(() => new THREE.CatmullRomCurve3(Array.from({ length: 5 }, () => new THREE.Vector3()), false, "catmullrom", 0.6)),
    [],
  );
  const curveRef = useRef(curves);

  useFrame(() => {
    if (last.current === rig.explode || !pump.current || !radiator.current) return;
    last.current = rig.explode;
    const a = pump.current.position;
    const b = radiator.current.position;
    curveRef.current.forEach((curve, i) => {
      const start = curve.points[0].set(...PUMP[i]).add(a);
      const end = curve.points[4].set(...INLET[i]).add(b);
      curve.points[1].copy(start).add(new THREE.Vector3(-0.01, 0.012, 0.05));
      curve.points[3].copy(end).add(new THREE.Vector3(-0.012 - i * 0.012, -0.045, 0.004));
      curve.points[2].lerpVectors(curve.points[1], curve.points[3], 0.5).add(new THREE.Vector3(-0.026, -0.012, 0.03));
      const mesh = refs.current[i];
      if (!mesh) return;
      mesh.geometry.dispose();
      mesh.geometry = new THREE.TubeGeometry(curve, 30, 0.0062, 9);
    });
  });

  return (
    <>
      {[0, 1].map((i) => (
        <mesh
          key={i}
          ref={(mesh) => {
            refs.current[i] = mesh;
            return () => mesh?.geometry.dispose();
          }}
          material={m.coolant}
          castShadow
        >
          <bufferGeometry />
        </mesh>
      ))}
    </>
  );
}

function Radiator() {
  const m = mats();
  return (
    <group position={[0, 0.447, 0.0]}>
      <mesh
        geometry={shared("rad-body", () => [
          rbox(0.124, 0.027, 0.026, 0.005, [0, 0, 0.145]),
          rbox(0.124, 0.027, 0.018, 0.005, [0, 0, -0.141]),
          rbox(0.004, 0.027, 0.27, 0.001, [-0.06, 0, 0]),
          rbox(0.004, 0.027, 0.27, 0.001, [0.06, 0, 0]),
          cyl(0.008, 0.008, 0.016, [0.034, -0.012, 0.152], undefined, 16),
          cyl(0.008, 0.008, 0.016, [-0.02, -0.012, 0.152], undefined, 16),
        ])}
        material={m.metalBlack}
        castShadow
      />
      <mesh
        geometry={shared("rad-fins", () => {
          const parts: THREE.BufferGeometry[] = [];
          for (let i = 0; i < 58; i++) parts.push(box(0.114, 0.022, 0.0012, [0, 0, -0.13 + i * 0.0046]));
          for (let i = 0; i < 9; i++) parts.push(box(0.0022, 0.024, 0.268, [-0.05 + i * 0.0125, 0, 0.002]));
          return parts;
        })}
        material={m.metalDark}
      />
      <Fan position={[0, -0.027, -0.062]} rotation={[Math.PI / 2, 0, 0]} speed={0.9} />
      <Fan position={[0, -0.027, 0.062]} rotation={[Math.PI / 2, 0, 0]} speed={0.9} />
    </group>
  );
}

export function PCInternals() {
  const pump = useRef<THREE.Group>(null);
  const radiator = useRef<THREE.Group>(null);

  useFrame(() => {
    if (pump.current) applyExplode(pump.current, "cooler");
    if (radiator.current) applyExplode(radiator.current, "radiator");
  });

  return (
    <group>
      <Part id="motherboard"><Motherboard /></Part>
      <Part id="ram"><Ram /></Part>
      <group ref={pump}><Cooler /></group>
      <Part id="gpu"><Gpu /></Part>
      <Part id="psu"><Psu /></Part>
      <Part id="storage"><Storage /></Part>
      <group ref={radiator}><Radiator /></group>
      <CoolantLines pump={pump} radiator={radiator} />
      <Part id="fans">
        {[0.098, 0.222, 0.346].map((y) => (
          <Fan key={y} position={[0, y, 0.196]} />
        ))}
      </Part>
      <Part id="rearFan">
        <Fan position={[-0.01, 0.37, -0.208]} rotation={[0, Math.PI, 0]} speed={1.1} />
      </Part>
    </group>
  );
}
