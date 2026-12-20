import { Vector3 } from 'three';

/** Ярус ветвей: конус с основанием на высоте `baseY`. */
export interface TierGeometry {
  readonly radius: number;
  readonly height: number;
  readonly baseY: number;
}

/** Ствол: усечённый цилиндр с основанием в начале координат. */
export const TRUNK_GEOMETRY = {
  radiusTop: 0.16,
  radiusBottom: 0.22,
  height: 0.9,
  radialSegments: 24,
} as const;

/** Ярусы снизу вверх; каждый следующий уже и перекрывает основание предыдущего. */
export const BRANCH_TIERS: readonly TierGeometry[] = [
  { radius: 1.6, height: 1.7, baseY: 0.7 },
  { radius: 1.25, height: 1.5, baseY: 1.55 },
  { radius: 0.9, height: 1.3, baseY: 2.4 },
];

export const TIER_RADIAL_SEGMENTS = 48;

/** Высота верхушки ёлки. */
export const TREE_TOP_Y =
  BRANCH_TIERS[BRANCH_TIERS.length - 1].baseY + BRANCH_TIERS[BRANCH_TIERS.length - 1].height;

/** Гирлянда: спираль лампочек вокруг ёлки. */
export const GARLAND_GEOMETRY = {
  bulbCount: 40,
  turns: 4,
  bulbRadius: 0.07,
  /** Насколько лампочка выступает над поверхностью ветвей. */
  surfaceOffset: 0.05,
  /** Диапазон высот спирали — чуть выше основания нижнего яруса и чуть ниже верхушки. */
  bottomY: 0.9,
  topY: TREE_TOP_Y - 0.35,
} as const;

/**
 * Радиус силуэта ёлки на высоте `y`: внешняя поверхность всех ярусов,
 * содержащих эту высоту. Вне ярусов — 0.
 */
export function treeRadiusAt(y: number): number {
  let radius = 0;
  for (const tier of BRANCH_TIERS) {
    const top = tier.baseY + tier.height;
    if (y >= tier.baseY && y <= top) {
      radius = Math.max(radius, tier.radius * (1 - (y - tier.baseY) / tier.height));
    }
  }
  return radius;
}

/**
 * Позиции лампочек гирлянды в порядке зажигания (снизу вверх):
 * равномерная спираль по поверхности ёлки с выносом на `surfaceOffset`.
 */
export function garlandBulbPositions(): Vector3[] {
  const { bulbCount, turns, bottomY, topY, surfaceOffset } = GARLAND_GEOMETRY;
  const positions: Vector3[] = [];
  const lastIndex = Math.max(bulbCount - 1, 1);

  for (let i = 0; i < bulbCount; i++) {
    const t = i / lastIndex;
    const y = bottomY + (topY - bottomY) * t;
    const angle = t * turns * Math.PI * 2;
    const radius = treeRadiusAt(y) + surfaceOffset;
    positions.push(new Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }

  return positions;
}
