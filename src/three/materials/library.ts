import * as THREE from "three";
import { tex } from "./textures";

const std = (params: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(params);

/** Light-emitting diffuser: milky when off, HDR when lit. */
const led = (base = "#34343c") =>
  std({ color: base, roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0 });

/** Standard material whose instance colour also drives emission. */
export function tinted(params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const material = std(params);
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;",
    );
  };
  return material;
}

/** Additive light spill on a surface. */
const spill = (map: THREE.Texture) =>
  new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });

function createLibrary() {
  return {
    // Surfaces that follow the theme.
    wall: std({ roughness: 0.94, bumpMap: tex("plaster"), bumpScale: 0.5 }),
    panel: std({ roughness: 0.96, bumpMap: tex("weave"), bumpScale: 0.6 }),
    slat: std({ roughness: 0.62, map: tex("slatWood") }),
    ceiling: std({ roughness: 0.97 }),
    floor: std({ roughness: 0.42, metalness: 0.12, map: tex("planks"), roughnessMap: tex("smudge"), bumpMap: tex("planks"), bumpScale: 0.4 }),
    rug: std({ roughness: 1, map: tex("rug"), bumpMap: tex("rug"), bumpScale: 2 }),
    trim: std({ roughness: 0.55, metalness: 0.25 }),

    // Desk finishes.
    walnut: std({ map: tex("walnut"), roughness: 0.46, bumpMap: tex("woodBump"), bumpScale: 0.35 }),
    blackAsh: std({ map: tex("blackAsh"), roughness: 0.58, bumpMap: tex("woodBump"), bumpScale: 0.5 }),
    oak: std({ map: tex("oak"), roughness: 0.52, bumpMap: tex("woodBump"), bumpScale: 0.3 }),

    // Metals.
    metalBlack: std({ color: "#17181c", metalness: 0.75, roughness: 0.42 }),
    metalDark: std({ color: "#33363d", metalness: 0.85, roughness: 0.36 }),
    metalGrey: std({ color: "#8b9099", metalness: 0.95, roughness: 0.32, bumpMap: tex("brushed"), bumpScale: 0.06 }),
    chrome: std({ color: "#d9dde4", metalness: 1, roughness: 0.24 }),
    copper: std({ color: "#c77d4e", metalness: 1, roughness: 0.28 }),
    gold: std({ color: "#c9a44c", metalness: 1, roughness: 0.3 }),

    // Plastics and coatings.
    black: std({ color: "#141519", roughness: 0.55 }),
    blackGloss: std({ color: "#0b0c0f", roughness: 0.16, metalness: 0.2 }),
    charcoal: std({ color: "#26282e", roughness: 0.6 }),
    grey: std({ color: "#6a6e77", roughness: 0.55 }),
    white: std({ color: "#e9ebee", roughness: 0.42 }),
    offWhite: std({ color: "#cfd2d7", roughness: 0.5 }),
    rubber: std({ color: "#0d0e11", roughness: 0.95 }),
    ceramic: std({ color: "#bdb7ac", roughness: 0.28 }),
    terracotta: std({ color: "#a3674b", roughness: 0.85 }),

    // Upholstery.
    fabricBlack: std({ color: "#1c1d22", roughness: 0.95, bumpMap: tex("weave"), bumpScale: 0.9 }),
    fabricGrey: std({ color: "#7c7a77", roughness: 0.95, bumpMap: tex("weave"), bumpScale: 0.9 }),
    leatherWhite: std({ color: "#e7e6e4", roughness: 0.5, bumpMap: tex("plaster"), bumpScale: 0.25 }),
    leatherBlack: std({ color: "#17181c", roughness: 0.46, bumpMap: tex("plaster"), bumpScale: 0.25 }),
    meshBack: std({
      color: "#33353d",
      roughness: 0.85,
      alphaMap: tex("mesh"),
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),

    // Case shells. Colours are eased by the director.
    caseBody: std({ color: "#191a1f", metalness: 0.55, roughness: 0.42 }),
    fanFrame: std({ color: "#131418", roughness: 0.5, metalness: 0.1 }),
    gpuShell: std({ color: "#1c1d22", roughness: 0.4, metalness: 0.5 }),
    caseInner: std({ color: "#101115", metalness: 0.4, roughness: 0.55 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#0f1117",
      transparent: true,
      opacity: 0.2,
      roughness: 0.04,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 2.2,
      depthWrite: false,
    }),

    // Electronics.
    pcb: std({ color: "#121a1c", roughness: 0.55, metalness: 0.25 }),
    pcbTrace: std({ color: "#21343a", roughness: 0.5, metalness: 0.4 }),
    slot: std({ color: "#2b2e35", roughness: 0.45, metalness: 0.3 }),
    sleeve: std({ color: "#1c1d21", roughness: 0.9 }),
    coolant: std({ color: "#0e0f12", roughness: 0.72 }),

    // Plants.
    leaf: std({ color: "#3f6b45", roughness: 0.62, side: THREE.DoubleSide }),
    leafDeep: std({ color: "#2c5339", roughness: 0.55, side: THREE.DoubleSide }),
    soil: std({ color: "#2b211a", roughness: 1 }),

    // Paper and objects.
    paper: std({ color: "#e6e1d7", roughness: 0.9 }),
    bookA: std({ color: "#5a4a78", roughness: 0.8 }),
    bookB: std({ color: "#2f5d6b", roughness: 0.8 }),
    bookC: std({ color: "#b5654a", roughness: 0.8 }),

    // Emitters.
    ledDesk: led(),
    ledA: led(),
    ledB: led(),
    ledSign: led("#4a4a55"),
    ledPc: led("#2a2b33"),
    fanBlade: std({ color: "#3a3c46", roughness: 0.4, emissive: "#ffffff", emissiveIntensity: 0, transparent: true, opacity: 0.92 }),
    ramGlow: led("#3a3b44"),
    powerLed: led("#202127"),
    keyGlow: led("#1b1c21"),
    lampBulb: led("#d9d4c6"),
    downlight: led("#55555c"),
    hex: tinted({ color: "#3c3c44", roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0 }),

    // Light spill.
    washDesk: spill(tex("wash")),
    washA: spill(tex("wash")),
    washB: spill(tex("wash")),
    washSign: spill(tex("glow")),
    washFloorA: spill(tex("glow")),
    washFloorB: spill(tex("glow")),
    washPc: spill(tex("glow")),
    washLamp: spill(tex("glow")),
    washHex: spill(tex("glow")),

    contact: new THREE.MeshBasicMaterial({
      map: tex("boxShadow"),
      color: "#000000",
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    corner: new THREE.MeshBasicMaterial({
      map: tex("wash"),
      color: "#000000",
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
    bracket: new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthTest: false, toneMapped: false }),
    proxy: new THREE.MeshBasicMaterial({ visible: false }),
  };
}

export type Library = ReturnType<typeof createLibrary>;

let library: Library | null = null;

export function mats(): Library {
  library ??= createLibrary();
  return library;
}

export function disposeMaterials(): void {
  if (!library) return;
  Object.values(library).forEach((material) => material.dispose());
  library = null;
}
