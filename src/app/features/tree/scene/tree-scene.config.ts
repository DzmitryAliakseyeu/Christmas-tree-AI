/** Цвета 3D-сцены ёлки (hex для Three.js). */
export const TREE_PALETTE = {
  trunk: 0x5c3a1e,
  needles: 0x1e7b3a,
  /** Цвета лампочек гирлянды, чередуются по кругу. */
  garland: [0xff5252, 0xffd54f, 0x40c4ff, 0x69f0ae],
} as const;

/** Параметры сцены: камера, свет, вращение. */
export const TREE_SCENE_CONFIG = {
  camera: {
    fov: 38,
    near: 0.1,
    far: 50,
    position: { x: 0, y: 2.4, z: 8.2 },
    lookAt: { x: 0, y: 1.9, z: 0 },
  },
  lights: {
    ambient: { color: 0x8aa0ff, intensity: 0.6 },
    key: { color: 0xfff1d6, intensity: 2.2, position: { x: 4, y: 7, z: 5 } },
    rim: { color: 0x6c8cff, intensity: 1.2, position: { x: -5, y: 3, z: -4 } },
  },
  /** Период полного оборота ёлки вокруг вертикальной оси. */
  rotationPeriodMs: 24_000,
  /** Ограничение pixel ratio для экономии GPU на retina-дисплеях. */
  maxPixelRatio: 2,
} as const;

/** Параметры свечения лампочек. */
export const GARLAND_GLOW = {
  /** Интенсивность свечения зажжённой лампочки. */
  intensity: 2.5,
  /** Доля интенсивности в нижней точке мерцания. */
  twinkleMin: 0.35,
} as const;
