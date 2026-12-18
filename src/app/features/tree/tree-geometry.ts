/** Система координат SVG-сцены ёлки. */
export const TREE_VIEW_BOX = '0 0 300 400';

/** Ствол: прямоугольник у основания сцены. */
export const TRUNK_RECT = { x: 135, y: 300, width: 30, height: 80, rx: 4 } as const;

/**
 * Ярусы ветвей снизу вверх: точки треугольников в координатах `TREE_VIEW_BOX`.
 * Каждый следующий ярус уже и выше предыдущего и перекрывает его основание.
 */
export const BRANCH_TIER_POINTS: readonly string[] = [
  '30,310 270,310 150,160',
  '60,240 240,240 150,100',
  '90,170 210,170 150,40',
];

/** Точка лампочки гирлянды в координатах `TREE_VIEW_BOX`. */
export interface GarlandBulbPoint {
  readonly cx: number;
  readonly cy: number;
}

/** Радиус лампочки гирлянды. */
export const GARLAND_BULB_RADIUS = 6;

/**
 * Лампочки гирлянды в порядке зажигания: снизу вверх, по одной нитке на ярус,
 * с лёгким зигзагом, чтобы нитка выглядела провисающей.
 */
export const GARLAND_BULB_POINTS: readonly GarlandBulbPoint[] = [
  { cx: 70, cy: 282 },
  { cx: 110, cy: 292 },
  { cx: 150, cy: 284 },
  { cx: 190, cy: 292 },
  { cx: 230, cy: 282 },
  { cx: 95, cy: 212 },
  { cx: 125, cy: 222 },
  { cx: 155, cy: 214 },
  { cx: 185, cy: 222 },
  { cx: 210, cy: 212 },
  { cx: 120, cy: 148 },
  { cx: 150, cy: 156 },
  { cx: 180, cy: 148 },
];
