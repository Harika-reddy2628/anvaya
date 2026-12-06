// Shared defaults for the hero connector study. The poster images in
// public/art/anvaya-connectors-*.webp are captured from this composed pose
// (scripts/capture-hero-poster.mjs), so changing a value here means
// recapturing them.

export type ConnectorKind = "cross" | "bridge" | "link";
export type ConnectorFinish = "cobalt" | "porcelain" | "charcoal";
export type Vec3 = [number, number, number];

export type ConnectorPlacement = {
  kind: ConnectorKind;
  finish: ConnectorFinish;
  position: Vec3;
  rotation: Vec3;
  scale: number;
};

export type SceneLayout = {
  camera: { position: Vec3; target: Vec3 };
  forms: ConnectorPlacement[];
};

export const materials = {
  cobalt: {
    color: "#2454ff",
    roughness: 0.26,
    metalness: 0.12,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
  },
  porcelain: {
    color: "#eef0f6",
    roughness: 0.32,
    metalness: 0,
    clearcoat: 0.25,
    clearcoatRoughness: 0.3,
  },
  charcoal: {
    color: "#1b1d24",
    roughness: 0.34,
    metalness: 0.1,
    clearcoat: 0.7,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.45,
  },
} as const;

export const lighting = {
  exposure: 1.0,
  environmentIntensity: 0.75,
  key: { color: "#ffffff", intensity: 2.2, position: [-6, 8, 9] as Vec3 },
  fill: { color: "#dfe5ff", intensity: 0.5, position: [7, -3, 6] as Vec3 },
  rim: { color: "#8fa8ff", intensity: 2.4, position: [5, 6, -8] as Vec3 },
};

export const camera = { fov: 32, near: 0.1, far: 80 };

// Deeper forms recede into the stage colour, separating the depth layers.
export const atmosphere = { color: "#101116", near: 15, far: 34 };

// Six forms at three depth layers along a lower-left to upper-right diagonal.
// The large cobalt cross is the focal point; porcelain separates the
// silhouette and charcoal sits deepest.
export const desktopLayout: SceneLayout = {
  camera: { position: [0, 0, 17], target: [0, 0, 0] },
  forms: [
    { kind: "cross", finish: "cobalt", position: [1.1, -0.2, 0.6], rotation: [0.5, -0.62, 0.36], scale: 2.0 },
    { kind: "bridge", finish: "charcoal", position: [4.6, 1.9, -2.6], rotation: [-0.3, 0.75, 0.5], scale: 1.75 },
    { kind: "link", finish: "porcelain", position: [-3.7, -2.3, 1.5], rotation: [1.2, 0.55, -0.35], scale: 1.15 },
    { kind: "link", finish: "cobalt", position: [-5.7, 2.5, -1.2], rotation: [0.55, -0.35, 0.7], scale: 0.95 },
    { kind: "bridge", finish: "porcelain", position: [6.6, -3.5, 1.4], rotation: [0.6, -0.45, -0.75], scale: 1.2 },
    { kind: "cross", finish: "charcoal", position: [-1.9, 2.7, -4.2], rotation: [-0.25, 0.95, 0.45], scale: 1.3 },
  ],
};

export const mobileLayout: SceneLayout = {
  camera: { position: [0, 0, 19], target: [0, 0, 0] },
  forms: [
    { kind: "cross", finish: "cobalt", position: [0.4, 0.1, 0.6], rotation: [0.5, -0.62, 0.36], scale: 1.75 },
    { kind: "bridge", finish: "charcoal", position: [2.4, 3.6, -2.6], rotation: [-0.3, 0.75, 0.5], scale: 1.45 },
    { kind: "link", finish: "porcelain", position: [-1.9, -3.4, 1.5], rotation: [1.2, 0.55, -0.35], scale: 1.0 },
    { kind: "link", finish: "cobalt", position: [-2.9, 3.6, -1.2], rotation: [0.55, -0.35, 0.7], scale: 0.8 },
    { kind: "bridge", finish: "porcelain", position: [3.1, -3.8, 1.2], rotation: [0.6, -0.45, -0.75], scale: 0.95 },
    { kind: "cross", finish: "charcoal", position: [-2.6, 0.6, -4.4], rotation: [-0.25, 0.95, 0.45], scale: 1.1 },
  ],
};

export const motion = {
  // Peak ambient angular velocity is amplitude × frequency ≈ 0.03 rad/s.
  driftAmplitude: 0.24,
  driftFrequency: 0.125,
  bobAmplitude: 0.07,
  bobFrequency: 0.28,
  // Pointer response time constant (seconds) and limits.
  damping: 0.2,
  maxYaw: (3 * Math.PI) / 180,
  maxPitch: (2 * Math.PI) / 180,
  parallax: 0.22,
};

export const quality = {
  maxPixelRatioDesktop: 1.5,
  maxPixelRatioMobile: 1.25,
  minPixelRatio: 0.75,
  step: 0.25,
  warmupSeconds: 2,
  sampleFrames: 90,
  // Lower the pixel ratio above this median frame time (ms)…
  degradeAboveMs: 22,
  // …and return to the poster if it stays above this at minimum quality.
  abandonAboveMs: 40,
};

export const mobileQuery = "(max-width: 680px)";
