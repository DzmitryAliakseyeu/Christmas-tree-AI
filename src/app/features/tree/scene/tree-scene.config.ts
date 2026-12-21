/** Цвета 3D-сцены ёлки (hex для Three.js). */
export const TREE_PALETTE = {
  trunk: 0x5c3a1e,
  needles: 0x1e7b3a,
  /** Цвета лампочек гирлянды, чередуются по кругу. */
  garland: [0xff5252, 0xffd54f, 0x40c4ff, 0x69f0ae],
  /** Цвета шаров, чередуются по кругу. */
  ornaments: [0xd62839, 0xf5c242, 0x2f6fd6, 0xc9c9d6, 0x8e44ad],
  /** Колпачок-подвес шара. */
  ornamentCap: 0xe0b75a,
  /** Звезда на верхушке. */
  star: 0xffd166,
  /** Обёртка подарков, чередуется по кругу. */
  gifts: [0xc62828, 0x1565c0, 0x2e7d32, 0xf9a825, 0x6a1b9a, 0xef6c00],
  /** Лента подарков. */
  giftRibbon: 0xfff3c4,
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

/** Материал шаров: глянцевый металл, ловит блики от источников света. */
export const ORNAMENT_MATERIAL = {
  metalness: 0.65,
  roughness: 0.2,
  /** Лёгкая подсветка собственным цветом, чтобы шары читались и с теневой стороны. */
  emissiveIntensity: 0.12,
} as const;

/** Параметры появления и свечения звезды. */
export const STAR_GLOW = {
  /** Интенсивность собственного свечения звезды. */
  intensity: 1.6,
  /** Доля интенсивности в нижней точке пульсации. */
  pulseMin: 0.6,
  /** Точечный свет звезды, подсвечивающий верхушку ёлки. */
  light: { intensity: 6, distance: 4, decay: 2 },
  /** Сколько оборотов вокруг вертикальной оси звезда делает, докручиваясь на место. */
  spinTurns: 1,
  metalness: 0.7,
  roughness: 0.25,
} as const;

/** Материал подарков: матовая бумага и атласная лента. */
export const GIFT_MATERIAL = {
  paper: { metalness: 0.05, roughness: 0.7 },
  ribbon: { metalness: 0.3, roughness: 0.35 },
} as const;
