import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { THEMES, type ThemeDef } from "@/data/themes";
import { useSetup } from "@/store/setupStore";
import type { ThemeId } from "@/types/setup";

interface PanelSpec {
  color: string;
  gain: number;
  position: [number, number, number];
  size: [number, number];
}

/** A small studio of glowing panels, used only for reflections. */
function buildStudio(theme: ThemeDef): { scene: THREE.Scene; dispose: () => void } {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme.colors.wall).multiplyScalar(0.25);
  const panels: PanelSpec[] = [
    { color: theme.colors.key, gain: 5, position: [0, 4.5, 1], size: [4, 2] },
    { color: theme.colors.moon, gain: 4, position: [-5, 1.6, 1], size: [3, 2.2] },
    { color: theme.colors.accent, gain: 5, position: [4.6, 1.2, -1.5], size: [0.5, 4] },
    { color: theme.colors.secondary, gain: 5, position: [-4.2, 1, -3], size: [0.5, 4] },
    { color: theme.colors.accent, gain: 3, position: [0, 1.6, -5], size: [4, 0.35] },
    { color: theme.colors.key, gain: 2.2, position: [1.5, 2.2, 6], size: [3, 1.6] },
  ];
  const geometry = new THREE.PlaneGeometry(1, 1);
  const materials = panels.map(({ color, gain, position, size }) => {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(gain),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.scale.set(size[0], size[1], 1);
    mesh.lookAt(0, 1, 0);
    scene.add(mesh);
    return material;
  });
  return {
    scene,
    dispose: () => {
      geometry.dispose();
      materials.forEach((material) => material.dispose());
    },
  };
}

/** Reflection maps, baked once per theme and kept for the life of the scene. */
const baked = new Map<ThemeId, { texture: THREE.Texture; dispose: () => void }>();

export function bakeEnvironment(gl: THREE.WebGLRenderer, theme: ThemeId): THREE.Texture {
  let target = baked.get(theme);
  if (!target) {
    const generator = new THREE.PMREMGenerator(gl);
    const studio = buildStudio(THEMES[theme]);
    target = generator.fromScene(studio.scene, 0.03, 0.1, 30, { size: 128 });
    studio.dispose();
    generator.dispose();
    baked.set(theme, target);
  }
  return target.texture;
}

export function disposeEnvironments(): void {
  baked.forEach((target) => target.dispose());
  baked.clear();
}

/** Swaps the reflection environment with the theme. */
export function useThemeEnvironment(): void {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const theme = useSetup((state) => state.config.theme);

  useEffect(() => {
    Object.assign(scene, { environment: bakeEnvironment(gl, theme) });
    return () => {
      Object.assign(scene, { environment: null });
    };
  }, [gl, scene, theme]);
}
