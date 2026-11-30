/** Shared dimensions, in metres. */
export const ROOM = { left: -3.2, right: 3.2, back: -1.75, front: 4.4, height: 2.9 };

export const DESK = {
  /** Centre of the desk top. */
  z: -1.12,
  width: 2.3,
  depth: 0.86,
  /** Height of the working surface. */
  top: 0.74,
  /** Height of the raised shelf's surface above the floor. */
  shelf: 0.86,
};

export const PEDESTAL = { x: 1.62, z: -1.2, width: 0.66, depth: 0.62, height: 0.6 };

/** Where the PC rests, and where it floats while being explored. */
export const PC_REST = { position: [PEDESTAL.x, PEDESTAL.height, PEDESTAL.z] as const, yaw: 0.82 };
export const PC_PRESENT = { position: [0.82, 1.0, 0.42] as const, yaw: 0.72 };
