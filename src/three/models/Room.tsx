import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { useSetup } from "@/store/setupStore";
import { selectTier, useUi } from "@/store/uiStore";
import { mats } from "../materials/library";
import { tex } from "../materials/textures";
import { artwork, windowView } from "../materials/views";
import { live } from "../scene/live";
import { ROOM } from "../scene/layout";
import { at, box, capsule, cushion, extrude, merge, rbox, rod, roundedRect, shared, type V3 } from "../utils/geometry";

const W = ROOM.right - ROOM.left;
const D = ROOM.front - ROOM.back;
const MID_Z = (ROOM.front + ROOM.back) / 2;
const BACK = ROOM.back;

/** Wash texture is brightest at v=0, so it fades upward by default. */
function Wash({ p, r, size, kind }: { p: V3; r?: V3; size: [number, number]; kind: "washA" | "washB" | "washDesk" }) {
  return (
    <mesh position={p} rotation={r} material={mats()[kind]} renderOrder={2}>
      <planeGeometry args={size} />
    </mesh>
  );
}

function Corner({ p, r, size }: { p: V3; r?: V3; size: [number, number] }) {
  return (
    <mesh position={p} rotation={r} material={mats().corner} renderOrder={1}>
      <planeGeometry args={size} />
    </mesh>
  );
}

/** Upright plane with metre-scale UVs, as the reflector expects. */
function floorPlane(): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(W, D);
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * W, uv.getY(i) * D);
  return geometry;
}

const floorGeometry = () => at(floorPlane(), [0, 0, MID_Z], [-Math.PI / 2, 0, 0]);

function Floor() {
  const tier = useUi(selectTier);
  const reflector = useRef<THREE.MeshStandardMaterial & { mixStrength?: number }>(null);

  useFrame(() => {
    const material = reflector.current;
    if (!material) return;
    material.color.copy(live.colors.floor);
    material.mixStrength = 2.4 * live.levels.reflection;
  });

  if (tier !== "high") {
    return (
      <mesh geometry={shared("floor", floorGeometry)} material={mats().floor} receiveShadow />
    );
  }
  return (
    <mesh position={[0, 0, MID_Z]} rotation={[-Math.PI / 2, 0, 0]} geometry={shared("floor-plane", floorPlane)} receiveShadow>
      <MeshReflectorMaterial
        ref={reflector as never}
        resolution={512}
        blur={[220, 90]}
        mixBlur={1.2}
        mixStrength={2.4}
        mirror={0.4}
        depthScale={0.5}
        minDepthThreshold={0.3}
        maxDepthThreshold={1.2}
        roughness={0.72}
        metalness={0.25}
        map={tex("planks")}
        roughnessMap={tex("smudge")}
        bumpMap={tex("planks")}
        bumpScale={0.4}
      />
    </mesh>
  );
}

function slatWall(): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  const count = 38;
  const width = 2.5;
  for (let i = 0; i < count; i++) {
    parts.push(box(0.034, 2.52, 0.03, [-width / 2 + (i + 0.5) * (width / count), 1.31, BACK + 0.055]));
  }
  return parts;
}

function BackWall() {
  const m = mats();
  return (
    <group>
      <mesh position={[0, ROOM.height / 2, BACK]} material={m.wall} receiveShadow>
        <planeGeometry args={[W, ROOM.height]} />
      </mesh>

      {/* Slatted feature panel behind the desk. */}
      <mesh position={[0, 1.31, BACK + 0.02]} material={m.trim} receiveShadow>
        <boxGeometry args={[2.56, 2.56, 0.036]} />
      </mesh>
      <mesh geometry={shared("slats", slatWall)} material={m.slat} castShadow receiveShadow />

      {/* Vertical light channels either side of the slats. */}
      <mesh
        geometry={shared("slat-leds", () => [
          rbox(0.014, 2.5, 0.014, 0.006, [-1.31, 1.31, BACK + 0.03]),
          rbox(0.014, 2.5, 0.014, 0.006, [1.31, 1.31, BACK + 0.03]),
        ])}
        material={m.ledA}
      />
      <Wash kind="washA" p={[-1.86, 1.31, BACK + 0.012]} r={[0, 0, Math.PI / 2]} size={[2.7, 1.08]} />
      <Wash kind="washA" p={[1.86, 1.31, BACK + 0.012]} r={[0, 0, -Math.PI / 2]} size={[2.7, 1.08]} />

      {/* Ceiling cove. */}
      <mesh
        geometry={shared("cove-lip", () => [
          box(W, 0.1, 0.03, [0, 2.77, BACK + 0.16]),
          box(W, 0.02, 0.16, [0, 2.73, BACK + 0.08]),
        ])}
        material={m.ceiling}
      />
      <mesh geometry={shared("cove-led", () => rbox(W - 0.1, 0.02, 0.02, 0.008, [0, 2.712, BACK + 0.12]))} material={m.ledB} />
      <Wash kind="washB" p={[0, 2.2, BACK + 0.009]} r={[0, 0, Math.PI]} size={[W, 1.1]} />

      {/* Skirting. */}
      <mesh geometry={shared("skirting", () => box(W, 0.09, 0.02, [0, 0.045, BACK + 0.011]))} material={m.trim} />
      <Corner p={[0, 0.35, BACK + 0.007]} size={[W, 0.7]} />
      <Corner p={[ROOM.left + 0.4, ROOM.height / 2, BACK + 0.006]} r={[0, 0, -Math.PI / 2]} size={[ROOM.height, 0.8]} />
      <Corner p={[ROOM.right - 0.4, ROOM.height / 2, BACK + 0.006]} r={[0, 0, Math.PI / 2]} size={[ROOM.height, 0.8]} />

      <Shelves />
      <Artwork />
      <HexLights />
      <Sign />
    </group>
  );
}

function Shelves() {
  const m = mats();
  return (
    <group>
      <mesh
        geometry={shared("wall-shelves", () => [
          rbox(1.2, 0.035, 0.24, 0.006, [-2.3, 1.42, BACK + 0.125]),
          rbox(1.2, 0.035, 0.24, 0.006, [-2.3, 1.92, BACK + 0.125]),
        ])}
        material={m.slat}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={shared("shelf-leds", () => [
          rbox(1.12, 0.01, 0.012, 0.004, [-2.3, 1.398, BACK + 0.04]),
          rbox(1.12, 0.01, 0.012, 0.004, [-2.3, 1.898, BACK + 0.04]),
        ])}
        material={m.ledB}
      />
      <Wash kind="washB" p={[-2.3, 1.21, BACK + 0.013]} r={[0, 0, Math.PI]} size={[1.35, 0.36]} />
      <Wash kind="washB" p={[-2.3, 1.71, BACK + 0.013]} r={[0, 0, Math.PI]} size={[1.35, 0.36]} />
      {/* Low console under the shelves. */}
      <mesh
        geometry={shared("console", () => [
          rbox(1.36, 0.42, 0.4, 0.012, [-2.36, 0.29, BACK + 0.22]),
        ])}
        material={m.slat}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={shared("console-detail", () => [
          box(0.004, 0.36, 0.006, [-2.36, 0.29, BACK + 0.42]),
          box(0.004, 0.36, 0.006, [-2.58, 0.29, BACK + 0.42]),
          box(0.004, 0.36, 0.006, [-2.14, 0.29, BACK + 0.42]),
          ...[-0.6, 0.6].flatMap((x) => [-0.14, 0.14].map((z) => rod([-2.36 + x, 0, BACK + 0.22 + z * 1.1], [-2.36 + x, 0.08, BACK + 0.22 + z], 0.012))),
        ])}
        material={m.metalBlack}
      />
    </group>
  );
}

function Artwork() {
  const m = mats();
  const frames: { x: number; y: number; w: number; h: number; kind: "arcs" | "grid" }[] = [
    { x: 1.78, y: 2.0, w: 0.52, h: 0.72, kind: "arcs" },
    { x: 2.42, y: 1.86, w: 0.42, h: 0.58, kind: "grid" },
  ];
  return (
    <group>
      {frames.map(({ x, y, w, h, kind }) => (
        <group key={kind} position={[x, y, BACK + 0.02]}>
          <mesh
            geometry={shared(`frame-${kind}`, () => {
              const outer = roundedRect(w + 0.04, h + 0.04, 0.004);
              outer.holes.push(roundedRect(w - 0.01, h - 0.01, 0.002));
              return [extrude(outer, 0.022, 0.002)];
            })}
            material={m.metalBlack}
            castShadow
          />
          <mesh position={[0, 0, 0.006]}>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial map={artwork(kind)} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const HEX: [number, number][] = [[0, 0], [1, 0], [0.5, 0.87], [1.5, 0.87], [2, 0], [1.5, -0.87], [2.5, -0.87]];

const HEX_SIZE = 0.2;

function hexTile(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * HEX_SIZE * 0.54;
    const y = Math.sin(angle) * HEX_SIZE * 0.54;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  return extrude(shape, 0.012, 0.005);
}

const hexMatrix = new THREE.Matrix4();
const hexColor = new THREE.Color();

/** Light tiles; colour drifts across them between the theme's two accents. */
function HexLights() {
  const tiles = useRef<THREE.InstancedMesh>(null);
  const m = mats();

  useLayoutEffect(() => {
    const mesh = tiles.current;
    if (!mesh) return;
    HEX.forEach(([x, y], i) => {
      mesh.setMatrixAt(i, hexMatrix.makeTranslation(x * HEX_SIZE, y * HEX_SIZE, 0));
      mesh.setColorAt(i, hexColor.set("#ffffff"));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  useFrame(({ clock }) => {
    const mesh = tiles.current;
    if (!mesh) return;
    HEX.forEach(([x, y], i) => {
      const t = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 0.55 + x * 1.5 + y * 1.1);
      hexColor.copy(live.colors.accent).lerp(live.colors.secondary, t).multiplyScalar(0.45 + 0.55 * Math.abs(t - 0.5) * 2);
      mesh.setColorAt(i, hexColor);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <group position={[1.72, 1.36, BACK + 0.02]}>
      <instancedMesh ref={tiles} args={[undefined, undefined, HEX.length]} geometry={shared("hex", hexTile)} material={m.hex} />
      <mesh position={[0.22, 0, 0.002]} material={m.washHex} renderOrder={2}>
        <planeGeometry args={[1.5, 1.1]} />
      </mesh>
    </group>
  );
}

/** NEXUS wordmark in light tube, built from strokes rather than a font. */
function signStrokes(): THREE.BufferGeometry[] {
  const letters: [number, number][][][] = [
    [[[0, 0], [0, 1]], [[0, 1], [0.62, 0]], [[0.62, 0], [0.62, 1]]],
    [[[0, 0], [0, 1]], [[0, 1], [0.54, 1]], [[0, 0.5], [0.46, 0.5]], [[0, 0], [0.54, 0]]],
    [[[0, 0], [0.64, 1]], [[0, 1], [0.64, 0]]],
    [[[0, 1], [0, 0.24]], [[0, 0.24], [0.16, 0]], [[0.16, 0], [0.46, 0]], [[0.46, 0], [0.62, 0.24]], [[0.62, 0.24], [0.62, 1]]],
    [[[0.56, 0.86], [0.42, 1]], [[0.42, 1], [0.14, 1]], [[0.14, 1], [0, 0.84]], [[0, 0.84], [0, 0.66]], [[0, 0.66], [0.14, 0.52]], [[0.14, 0.52], [0.42, 0.48]], [[0.42, 0.48], [0.56, 0.34]], [[0.56, 0.34], [0.56, 0.16]], [[0.56, 0.16], [0.42, 0]], [[0.42, 0], [0.14, 0]], [[0.14, 0], [0, 0.14]]],
  ];
  const scale = 0.17;
  const advance = 1.02;
  const total = (advance * 4 + 0.6) * scale;
  const parts: THREE.BufferGeometry[] = [];
  letters.forEach((strokes, i) => {
    const ox = i * advance * scale - total / 2;
    strokes.forEach(([a, b]) => {
      const ax = ox + a[0] * scale;
      const ay = a[1] * scale;
      const bx = ox + b[0] * scale;
      const by = b[1] * scale;
      const length = Math.hypot(bx - ax, by - ay);
      const angle = Math.atan2(by - ay, bx - ax) - Math.PI / 2;
      parts.push(capsule(0.0062, length, [(ax + bx) / 2, (ay + by) / 2, 0], [0, 0, angle]));
    });
  });
  return parts;
}

function Sign() {
  const m = mats();
  return (
    <group position={[0, 1.86, BACK + 0.1]}>
      <mesh geometry={shared("sign", signStrokes)} material={m.ledSign} />
      <mesh position={[0, 0.085, -0.02]} material={m.washSign} renderOrder={2}>
        <planeGeometry args={[1.9, 0.95]} />
      </mesh>
    </group>
  );
}

const WINDOW = { z: 0.35, y: 1.55, w: 2.5, h: 1.7 };

function WindowView() {
  const theme = useSetup((state) => state.config.theme);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uA: { value: windowView("cyberpunk") as THREE.Texture },
          uB: { value: windowView("cyberpunk") as THREE.Texture },
          uMix: { value: 1 },
          uGain: { value: 0.8 },
        },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `
          uniform sampler2D uA; uniform sampler2D uB; uniform float uMix; uniform float uGain; varying vec2 vUv;
          void main(){
            vec3 c = mix(texture2D(uA, vUv).rgb, texture2D(uB, vUv).rgb, smoothstep(0.0, 1.0, uMix));
            gl_FragColor = vec4(c * uGain, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  const uniforms = useRef(material.uniforms);

  useEffect(() => {
    const u = uniforms.current;
    const next = windowView(theme);
    if (u.uB.value === next) return;
    u.uA.value = u.uB.value;
    u.uB.value = next;
    u.uMix.value = 0;
  }, [theme]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, dt) => {
    const u = uniforms.current;
    u.uMix.value = Math.min(1, u.uMix.value + dt * 0.9);
    u.uGain.value = 0.55 + live.levels.moonOn * 0.022;
  });

  return (
    <mesh position={[ROOM.left - 0.12, WINDOW.y, WINDOW.z]} rotation={[0, Math.PI / 2, 0]} material={material}>
      <planeGeometry args={[WINDOW.w + 0.3, WINDOW.h + 0.2]} />
    </mesh>
  );
}

function LeftWall() {
  const group = useRef<THREE.Group>(null);
  const m = mats();
  useFrame(({ camera }) => {
    if (group.current) group.current.visible = camera.position.x > ROOM.left;
  });
  const x = ROOM.left;
  const { z, y, w, h } = WINDOW;
  return (
    <group ref={group}>
      <mesh
        position={[x, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        geometry={shared("left-wall", () => {
          // Local x runs along -z once rotated.
          const shape = new THREE.Shape();
          shape.moveTo(-ROOM.front, 0);
          shape.lineTo(-BACK, 0);
          shape.lineTo(-BACK, ROOM.height);
          shape.lineTo(-ROOM.front, ROOM.height);
          const hole = new THREE.Path();
          hole.moveTo(-z - w / 2, y - h / 2);
          hole.lineTo(-z - w / 2, y + h / 2);
          hole.lineTo(-z + w / 2, y + h / 2);
          hole.lineTo(-z + w / 2, y - h / 2);
          shape.holes.push(hole);
          return new THREE.ShapeGeometry(shape);
        })}
        material={m.wall}
        receiveShadow
      />
      <mesh
        geometry={shared("window-frame", () => [
          rbox(0.14, 0.05, w + 0.1, 0.008, [x - 0.02, y + h / 2, z]),
          rbox(0.22, 0.05, w + 0.16, 0.008, [x + 0.03, y - h / 2, z]),
          rbox(0.14, h, 0.05, 0.008, [x - 0.02, y, z - w / 2]),
          rbox(0.14, h, 0.05, 0.008, [x - 0.02, y, z + w / 2]),
          rbox(0.05, h, 0.035, 0.006, [x - 0.04, y, z - w / 6]),
          rbox(0.05, h, 0.035, 0.006, [x - 0.04, y, z + w / 6]),
        ])}
        material={m.trim}
        castShadow
      />
      <WindowView />
      <mesh
        geometry={shared("curtains", () =>
          [z - w / 2 - 0.16, z + w / 2 + 0.16].map((cz) =>
            cushion(0.05, 2.5, 0.46, 0.02, (v) => {
              v.x += Math.sin(v.z * 62) * 0.028;
            }, [x + 0.11, 1.36, cz], [0, 0, 0], [2, 2, 46]),
          ),
        )}
        material={m.panel}
        castShadow
        receiveShadow
      />
      <mesh geometry={shared("rail", () => rod([x + 0.11, 2.64, z - w / 2 - 0.5], [x + 0.11, 2.64, z + w / 2 + 0.5], 0.012))} material={m.metalBlack} />
      <Corner p={[x + 0.005, 0.35, MID_Z]} r={[0, Math.PI / 2, 0]} size={[D, 0.7]} />
      {/* Free-standing light column in the back corner. */}
      <group position={[-2.98, 0, -1.0]}>
        <mesh geometry={shared("column-base", () => [rbox(0.18, 0.025, 0.18, 0.01, [0, 0.0125, 0]), rbox(0.03, 1.56, 0.02, 0.005, [-0.012, 0.8, 0])])} material={m.metalBlack} castShadow />
        <mesh geometry={shared("column-led", () => capsule(0.013, 1.46, [0.008, 0.8, 0]))} material={m.ledB} />
      </group>
      <Wash kind="washB" p={[x + 0.008, 0.95, -1.0]} r={[0, Math.PI / 2, Math.PI / 2]} size={[1.9, 0.8]} />
    </group>
  );
}

function RightWall() {
  const group = useRef<THREE.Group>(null);
  const m = mats();
  useFrame(({ camera }) => {
    if (group.current) group.current.visible = camera.position.x < ROOM.right;
  });
  const x = ROOM.right;
  return (
    <group ref={group}>
      <mesh position={[x, ROOM.height / 2, MID_Z]} rotation={[0, -Math.PI / 2, 0]} material={m.wall} receiveShadow>
        <planeGeometry args={[D, ROOM.height]} />
      </mesh>
      {/* Upholstered acoustic panels with a light line between them. */}
      <mesh
        geometry={shared("acoustic", () => {
          const parts: THREE.BufferGeometry[] = [];
          for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 2; j++) {
              parts.push(rbox(0.06, 0.92, 0.82, 0.026, [x - 0.032, 0.82 + j * 0.96, -1.12 + i * 0.9], undefined, 3));
            }
          }
          return parts;
        })}
        material={m.panel}
        castShadow
        receiveShadow
      />
      <mesh geometry={shared("right-led", () => rbox(0.012, 0.012, 3.6, 0.005, [x - 0.02, 1.3, 0.23]))} material={m.ledA} />
      <Wash kind="washA" p={[x - 0.066, 1.52, 0.23]} r={[0, -Math.PI / 2, 0]} size={[3.7, 0.42]} />
      <Wash kind="washA" p={[x - 0.066, 1.08, 0.23]} r={[0, -Math.PI / 2, Math.PI]} size={[3.7, 0.42]} />
      <Corner p={[x - 0.005, 0.35, MID_Z]} r={[0, -Math.PI / 2, 0]} size={[D, 0.7]} />
    </group>
  );
}

function Ceiling() {
  const group = useRef<THREE.Group>(null);
  const m = mats();
  useFrame(({ camera }) => {
    if (group.current) group.current.visible = camera.position.y < ROOM.height;
  });
  const y = ROOM.height;
  return (
    <group ref={group}>
      <mesh position={[0, y, MID_Z]} rotation={[Math.PI / 2, 0, 0]} material={m.ceiling}>
        <planeGeometry args={[W, D]} />
      </mesh>
      <mesh
        geometry={shared("ceiling-frame", () => {
          const outer = roundedRect(3.0, 1.7, 0.08);
          outer.holes.push(roundedRect(2.9, 1.6, 0.06));
          return [extrude(outer, 0.02, 0, [0, y - 0.02, 0.0], [-Math.PI / 2, 0, 0])];
        })}
        material={m.ledB}
      />
      <mesh
        geometry={shared("downlights", () =>
          [[-2.3, -1.1], [2.3, -1.1], [-2.3, 1.4], [2.3, 1.4]].map(([px, pz]) => rbox(0.1, 0.012, 0.1, 0.005, [px, y - 0.006, pz])),
        )}
        material={m.downlight}
      />
    </group>
  );
}

function Rug() {
  const m = mats();
  return (
    <group position={[-0.1, 0, 0.35]}>
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.rug} receiveShadow>
        <planeGeometry args={[2.7, 1.9]} />
      </mesh>
      <mesh
        geometry={shared("rug-edge", () => merge([rbox(2.72, 0.01, 1.92, 0.004, [0, 0.0005, 0])]))}
        material={m.fabricBlack}
        receiveShadow
      />
    </group>
  );
}

export function Room() {
  return (
    <group>
      <Floor />
      <Rug />
      <BackWall />
      <LeftWall />
      <RightWall />
      <Ceiling />
    </group>
  );
}
