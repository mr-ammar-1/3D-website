import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];
export type V2 = [number, number];

const matrix = new THREE.Matrix4();
const quaternion = new THREE.Quaternion();
const euler = new THREE.Euler();
const position = new THREE.Vector3();
const scaling = new THREE.Vector3();

/** Bakes a transform into a geometry. */
export function at(geometry: THREE.BufferGeometry, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]): THREE.BufferGeometry {
  matrix.compose(
    position.set(...p),
    quaternion.setFromEuler(euler.set(...r)),
    scaling.set(...s),
  );
  geometry.applyMatrix4(matrix);
  return geometry;
}

export const box = (w: number, h: number, d: number, p?: V3, r?: V3) =>
  at(new THREE.BoxGeometry(w, h, d), p, r);

/** Box with softened edges; the workhorse for furniture and hardware. */
export const rbox = (w: number, h: number, d: number, radius = 0.01, p?: V3, r?: V3, segments = 2) =>
  at(new RoundedBoxGeometry(w, h, d, segments, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)), p, r);

export const cyl = (top: number, bottom: number, h: number, p?: V3, r?: V3, segments = 24, open = false) =>
  at(new THREE.CylinderGeometry(top, bottom, h, segments, 1, open), p, r);

export const sphere = (radius: number, p?: V3, s?: V3, segments = 20) =>
  at(new THREE.SphereGeometry(radius, segments, Math.ceil(segments * 0.7)), p, [0, 0, 0], s);

export const torus = (radius: number, tube: number, p?: V3, r?: V3, segments = 40, arc = Math.PI * 2, tubeSegments = 10) =>
  at(new THREE.TorusGeometry(radius, tube, tubeSegments, segments, arc), p, r);

export const capsule = (radius: number, length: number, p?: V3, r?: V3) =>
  at(new THREE.CapsuleGeometry(radius, length, 5, 14), p, r);

export const lathe = (points: V2[], p?: V3, r?: V3, segments = 32) =>
  at(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments), p, r);

export const tube = (points: V3[], radius: number, segments = 24, radial = 8, tension = 0.5) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)), false, "catmullrom", tension),
    segments,
    radius,
    radial,
  );

/** Straight cylinder between two points. */
export function rod(a: V3, b: V3, radius: number, segments = 12): THREE.BufferGeometry {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const geometry = new THREE.CylinderGeometry(radius, radius, start.distanceTo(end), segments);
  const direction = end.clone().sub(start).normalize();
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction));
  const mid = start.add(end).multiplyScalar(0.5);
  geometry.translate(mid.x, mid.y, mid.z);
  return geometry;
}

export function roundedRect(w: number, h: number, radius: number): THREE.Shape {
  const x = -w / 2;
  const y = -h / 2;
  const r = Math.min(radius, w / 2, h / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

export const extrude = (shape: THREE.Shape, depth: number, bevel = 0, p?: V3, r?: V3, curveSegments = 10) =>
  at(
    new THREE.ExtrudeGeometry(shape, {
      depth,
      curveSegments,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
    }),
    p,
    r,
  );

/**
 * A padded volume: a densely subdivided rounded box whose vertices can be bent
 * by `deform`. Used for cushions, curved displays and upholstered shells.
 */
export function cushion(
  w: number,
  h: number,
  d: number,
  radius: number,
  deform?: (v: THREE.Vector3) => void,
  p?: V3,
  r?: V3,
  divisions: V3 = [14, 14, 6],
): THREE.BufferGeometry {
  const geometry = new THREE.BoxGeometry(1, 1, 1, ...divisions);
  geometry.deleteAttribute("uv");
  geometry.deleteAttribute("normal");
  const smooth = mergeVertices(geometry);
  const attribute = smooth.getAttribute("position");
  const rad = Math.min(radius, w / 2.01, h / 2.01, d / 2.01);
  const v = new THREE.Vector3();
  const inner = new THREE.Vector3();
  // Pull grid lines toward the edges, where the curvature is.
  const ease = (t: number) => {
    const a = Math.abs(t * 2);
    return (Math.sign(t) * (1 - Math.pow(1 - a, 1.5))) / 2;
  };
  for (let i = 0; i < attribute.count; i++) {
    v.set(ease(attribute.getX(i)) * w, ease(attribute.getY(i)) * h, ease(attribute.getZ(i)) * d);
    inner.set(
      THREE.MathUtils.clamp(v.x, -w / 2 + rad, w / 2 - rad),
      THREE.MathUtils.clamp(v.y, -h / 2 + rad, h / 2 - rad),
      THREE.MathUtils.clamp(v.z, -d / 2 + rad, d / 2 - rad),
    );
    v.sub(inner);
    if (v.lengthSq() > 0) v.setLength(rad);
    v.add(inner);
    deform?.(v);
    attribute.setXYZ(i, v.x, v.y, v.z);
  }
  smooth.computeVertexNormals();
  return at(smooth, p, r);
}

/** Rounds the outline of a panel in two axes, beyond what its thickness allows. */
export function roundOutline(v: THREE.Vector3, w: number, h: number, radius: number, second: "y" | "z" = "y"): void {
  const x = Math.abs(v.x) - (w / 2 - radius);
  const y = Math.abs(v[second]) - (h / 2 - radius);
  if (x <= 0 || y <= 0) return;
  const k = Math.max(x, y) / Math.hypot(x, y);
  v.x = Math.sign(v.x) * (w / 2 - radius + x * k);
  v[second] = Math.sign(v[second]) * (h / 2 - radius + y * k);
}

/** World-scale box projection, so tiling textures keep a constant real size. */
function projectUv(geometry: THREE.BufferGeometry): void {
  const pos = geometry.getAttribute("position");
  const uv = new Float32Array(pos.count * 2);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const nx = Math.abs(n.x);
    const ny = Math.abs(n.y);
    const nz = Math.abs(n.z);
    [a, b, c].forEach((v, k) => {
      const o = (i + k) * 2;
      if (ny >= nx && ny >= nz) {
        uv[o] = v.x;
        uv[o + 1] = v.z;
      } else if (nx >= nz) {
        uv[o] = v.z;
        uv[o + 1] = v.y;
      } else {
        uv[o] = v.x;
        uv[o + 1] = v.y;
      }
    });
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

/** Merges parts that share a material into one draw call. */
export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const clean = parts.map((part) => {
    const flat = part.index ? part.toNonIndexed() : part;
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", flat.getAttribute("position"));
    out.setAttribute("normal", flat.getAttribute("normal"));
    return out;
  });
  const merged = mergeGeometries(clean, false);
  if (!merged) throw new Error("Could not merge geometry");
  projectUv(merged);
  parts.forEach((part) => part.dispose());
  return merged;
}

const cache = new Map<string, THREE.BufferGeometry>();

/** Builds a geometry once and shares it for the life of the scene. */
export function shared(key: string, build: () => THREE.BufferGeometry | THREE.BufferGeometry[]): THREE.BufferGeometry {
  let geometry = cache.get(key);
  if (!geometry) {
    const built = build();
    geometry = Array.isArray(built) ? merge(built) : built;
    cache.set(key, geometry);
  }
  return geometry;
}

export function disposeGeometries(): void {
  cache.forEach((geometry) => geometry.dispose());
  cache.clear();
}
