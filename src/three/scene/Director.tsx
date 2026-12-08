import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { soundscape } from "@/audio/soundscape";
import { THEMES } from "@/data/themes";
import { useSetup } from "@/store/setupStore";
import { selectTier, useUi } from "@/store/uiStore";
import type { BuildTier, LightingState, LightZone, SetupConfig } from "@/types/setup";
import { mats } from "../materials/library";
import { screenGlow } from "../materials/screens";
import { prefersReducedMotion } from "../utils/motion";
import { fans, level, live, powerOf, rig, stepLive } from "./live";
import { ROOM } from "./layout";
import { useThemeEnvironment } from "./createEnvironment";

const zoneColor = (lighting: LightingState) => (zone: LightZone) =>
  lighting.sync ? lighting.color : lighting.zones[zone];

const GLOW = { position: new THREE.Vector3(0, 1.34, -1.16), target: new THREE.Vector3(0, 0.7, 1) };
const SPOT = { position: new THREE.Vector3(-0.7, 2.5, 2.6), target: new THREE.Vector3(0.75, 1.15, 0.42), color: new THREE.Color("#eef0ff") };

const caseTarget = new THREE.Color();
const mix = new THREE.Color();

const SHELLS = {
  black: { body: "#25272e", inner: "#121317", fan: "#141519", gpu: "#1d1e23", glass: "#0f1117", opacity: 0.2 },
  white: { body: "#e4e7eb", inner: "#c9ced6", fan: "#dfe3e8", gpu: "#d3d8de", glass: "#c4d2e0", opacity: 0.12 },
  compact: { body: "#2c2f37", inner: "#16181d", fan: "#17181d", gpu: "#212329", glass: "#0f1117", opacity: 0.18 },
  compactLight: { body: "#dfe3e8", inner: "#bcc3cc", fan: "#d8dce2", gpu: "#ccd2d9", glass: "#c4d2e0", opacity: 0.12 },
} as const;

const TIER_FAN_MULT: Record<BuildTier, number> = {
  starter: 0.82,
  creator: 1,
  flagship: 1.28,
};

/** Eases every light and material in the room toward the current setup. */
export function Director() {
  const tier = useUi(selectTier);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.SpotLight>(null);
  const moon = useRef<THREE.SpotLight>(null);
  const coveB = useRef<THREE.PointLight>(null);
  const desk = useRef<THREE.PointLight>(null);
  const screen = useRef<THREE.SpotLight>(null);
  const shadows = useRef({ until: 0, present: -1, explode: -1, panel: -1, deskLift: -1, wall: true, config: null as SetupConfig | null });
  const scene = useThree((state) => state.scene);

  useThemeEnvironment();

  useEffect(() => {
    const aim = (light: THREE.SpotLight | null, x: number, y: number, z: number) => {
      if (!light) return () => undefined;
      light.target.position.set(x, y, z);
      shadows.current.until = 0;
      shadows.current.config = null;
      scene.add(light.target);
      return () => {
        scene.remove(light.target);
      };
    };
    const cleanups = [
      aim(key.current, 0.1, 0.5, -0.9),
      aim(moon.current, 0.2, 0.0, 0.1),
      aim(screen.current, 0, 0.7, 1),
    ];
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [scene, tier]);

  useFrame(({ gl, scene: root, clock, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { config } = useSetup.getState();
    const { lighting } = config;
    const theme = THEMES[config.theme];
    const energy = lighting.mode === "reactive" ? soundscape.getEnergy(clock.elapsedTime) : 0;
    stepLive(dt, config.theme, lighting.levels, zoneColor(lighting), screenGlow(config.screen, theme), lighting.mode, clock.elapsedTime, energy);

    const targetLift = config.deskPose === "stand" ? 0.32 : 0;
    rig.deskLift = THREE.MathUtils.damp(rig.deskLift, targetLift, 7, dt);
    if (Math.abs(rig.deskLift - targetLift) < 0.0005) rig.deskLift = targetLift;

    const { colors: c, levels: l, sliders, zones } = live;
    const m = mats();
    const room = 1 - rig.dim * 0.8;
    const surge = 1 + rig.surge * 0.5;
    const pcP = powerOf("pc");
    const deskP = powerOf("desk");
    const keyP = powerOf("keyboard");
    const monP = powerOf("monitor");

    gl.toneMappingExposure = l.exposure * (0.02 + 0.98 * rig.intro);
    root.environmentIntensity = level("envIdle", "envOn") * (0.35 + 0.65 * sliders.main) * (1 - rig.dim * 0.35);

    // Surfaces
    m.wall.color.copy(c.wall);
    m.panel.color.copy(c.panel);
    m.slat.color.copy(c.slat);
    m.ceiling.color.copy(c.ceiling);
    m.floor.color.copy(c.floor);
    m.rug.color.copy(c.rug);
    m.trim.color.copy(c.trim);

    // Case shell follows the chosen case; compact goes pale in Arctic.
    const shell = SHELLS[config.pcCase === "compact" && config.theme === "arctic" ? "compactLight" : config.pcCase];
    const k = 1 - Math.exp(-dt * 5);
    m.caseBody.color.lerp(caseTarget.set(shell.body), k);
    m.caseInner.color.lerp(caseTarget.set(shell.inner), k);
    m.fanFrame.color.lerp(caseTarget.set(shell.fan), k);
    m.gpuShell.color.lerp(caseTarget.set(shell.gpu), k);
    m.glass.color.lerp(caseTarget.set(shell.glass), k);
    m.glass.opacity = shell.opacity * (1 - rig.panel * 0.8);
    m.caseBody.metalness += ((shell.body === SHELLS.black.body ? 0.55 : 0.2) - m.caseBody.metalness) * k;

    // Lights
    if (hemi.current) {
      hemi.current.color.copy(c.hemiSky);
      hemi.current.groundColor.copy(c.hemiGround);
      hemi.current.intensity = level("hemiIdle", "hemiOn") * (0.3 + 0.7 * sliders.main) * room * 2.1;
    }
    if (key.current) {
      key.current.color.copy(c.key);
      key.current.intensity = level("keyIdle", "keyOn") * sliders.main * room * 2.8;
      key.current.shadow.radius = l.shadowRadius;
    }
    if (moon.current) {
      moon.current.color.copy(c.moon);
      moon.current.intensity = level("moonIdle", "moonOn") * 3 * room;
    }
    const strip = level("stripIdle", "stripOn") * sliders.ambient * room * surge;
    if (coveB.current) {
      coveB.current.color.copy(c.secondary);
      coveB.current.intensity = level("fillIdle", "fillOn") * 0.62 * sliders.ambient * room;
    }
    if (desk.current) {
      desk.current.position.y = 0.66 + rig.deskLift;
      desk.current.color.copy(zones.desk);
      desk.current.intensity = deskP * sliders.deskLed * 0.5 * room * surge;
    }
    if (screen.current) {
      // One light does two jobs: monitor glow, or the spotlight on a presented PC.
      const d = rig.dim;
      screen.current.position.set(
        THREE.MathUtils.lerp(GLOW.position.x, SPOT.position.x, d),
        THREE.MathUtils.lerp(GLOW.position.y + rig.deskLift, SPOT.position.y, d),
        THREE.MathUtils.lerp(GLOW.position.z, SPOT.position.z, d),
      );
      screen.current.target.position.set(
        THREE.MathUtils.lerp(GLOW.target.x, SPOT.target.x, d),
        THREE.MathUtils.lerp(GLOW.target.y + rig.deskLift, SPOT.target.y, d),
        THREE.MathUtils.lerp(GLOW.target.z, SPOT.target.z, d),
      );
      screen.current.angle = THREE.MathUtils.lerp(1.15, 0.36, d);
      screen.current.distance = THREE.MathUtils.lerp(3.2, 6, d);
      screen.current.color.copy(live.screen).lerp(SPOT.color, d);
      const glow = Math.max(0, monP - 0.5) * 2 * sliders.monitor * 3.4;
      screen.current.intensity = THREE.MathUtils.lerp(glow, 34 * (1 - 0.95 * m.caseInner.color.g), d);
    }

    // Shadows re-render only while something that casts one is moving.
    const cast = shadows.current;
    const wall = camera.position.x > ROOM.left;
    if (cast.config !== config || cast.present !== rig.present || cast.explode !== rig.explode || cast.panel !== rig.panel || cast.deskLift !== rig.deskLift || cast.wall !== wall) {
      Object.assign(cast, { config, present: rig.present, explode: rig.explode, panel: rig.panel, deskLift: rig.deskLift, wall, until: clock.elapsedTime + 1.3 });
    }
    const moving = clock.elapsedTime < cast.until;
    for (const light of [key.current, moon.current]) {
      if (!light) continue;
      light.shadow.autoUpdate = false;
      if (moving || !light.shadow.map) light.shadow.needsUpdate = true;
    }

    // Emitters
    const lit = (material: THREE.MeshStandardMaterial, color: THREE.Color, intensity: number) => {
      material.emissive.copy(color);
      material.emissiveIntensity = intensity;
    };
    lit(m.ledA, c.accent, strip * 1.45);
    lit(m.ledB, c.secondary, strip * 1.15);
    m.hex.emissiveIntensity = strip * 0.95;
    lit(m.ledSign, c.accent, strip * 1.5);
    lit(m.downlight, c.key, level("stripIdle", "stripOn") * sliders.main * 1.4 * room);
    lit(m.lampBulb, mix.set("#ffd9a3"), (0.5 + 1.6 * powerOf("ambient")) * sliders.ambient);

    lit(m.ledDesk, zones.desk, deskP * sliders.deskLed * 1.25 * room * surge);
    lit(m.ledPc, zones.pc, pcP * sliders.pcRgb * 1.7 * surge);
    lit(m.fanBlade, zones.pc, pcP * sliders.pcRgb * 0.42);
    lit(m.ramGlow, zones.pc, pcP * sliders.pcRgb * (1.3 + 0.35 * Math.sin(clock.elapsedTime * 2.2)));
    lit(m.keyGlow, zones.keyboard, keyP * (0.4 + 0.6 * sliders.deskLed) * 1.5);
    lit(m.powerLed, mix.set(rig.power.led > 0.5 || rig.attract > 0.5 ? "#e9f6ff" : "#ff8a4c"), 0.3 + powerOf("led") * 0.5);

    // Spill
    const wash = (material: THREE.MeshBasicMaterial, color: THREE.Color, opacity: number) => {
      material.color.copy(color);
      material.opacity = Math.min(1, opacity);
      material.visible = opacity > 0.004;
    };
    wash(m.washFloorA, c.accent, strip * l.wash * 0.1);
    wash(m.washFloorB, c.secondary, strip * l.wash * 0.13);
    wash(m.washA, c.accent, strip * l.wash * 0.33);
    wash(m.washB, c.secondary, strip * l.wash * 0.28);
    wash(m.washHex, c.accent, strip * l.wash * 0.16);
    wash(m.washSign, c.accent, strip * l.wash * 0.17);
    wash(m.washDesk, zones.desk, deskP * sliders.deskLed * 0.36 * room * Math.max(0.5, l.wash));
    wash(m.washPc, zones.pc, pcP * sliders.pcRgb * 0.3 * Math.max(0.4, l.wash));
    wash(m.washLamp, mix.set("#ffcf94"), (0.03 + powerOf("ambient") * 0.1) * sliders.ambient * room);

    // Fans
    const speed = (powerOf("fans") * 13 * TIER_FAN_MULT[config.buildTier] * dt) / (prefersReducedMotion() ? 5 : 1);
    if (speed > 0.0001) fans.forEach((multiplier, object) => (object.rotation.z -= speed * multiplier));
  }, -2);

  const shadowSize = tier === "high" ? 2048 : 1024;
  return (
    <>
      <hemisphereLight ref={hemi} />
      <spotLight
        key={`key-${shadowSize}`}
        ref={key}
        position={[1.5, 2.82, 1.9]}
        angle={0.82}
        penumbra={1}
        distance={9}
        decay={1.6}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={0.4}
        shadow-camera-far={7}
      />
      <spotLight
        key={`moon-${tier}`}
        ref={moon}
        position={[-6.2, 3.1, 0.75]}
        angle={0.36}
        penumbra={0.6}
        distance={14}
        decay={1.4}
        castShadow={tier !== "performance"}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-near={1.5}
        shadow-camera-far={11}
      />
      <pointLight ref={coveB} position={[0.9, 2.55, -0.9]} distance={5.5} decay={1.7} />
      <pointLight ref={desk} position={[0, 0.66, -1.6]} distance={2.6} decay={1.5} />
      <spotLight ref={screen} angle={1.15} penumbra={1} distance={3.2} decay={1.55} />
    </>
  );
}
