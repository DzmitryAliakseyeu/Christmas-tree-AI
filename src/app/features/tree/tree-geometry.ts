import { Vector2, Vector3 } from 'three';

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

/** Игрушки: шары, рассыпанные по поверхности ёлки. */
export const ORNAMENT_GEOMETRY = {
  count: 28,
  radius: 0.14,
  /** Колпачок-подвес над шаром. */
  cap: { radius: 0.035, height: 0.06 },
  /** Насколько центр шара вынесен за поверхность ветвей. */
  surfaceOffset: 0.08,
  /** Высота, с которой шар падает на своё место. */
  dropHeight: 0.8,
  bottomY: 0.85,
  topY: TREE_TOP_Y - 0.6,
  /** Зерно генератора — раскладка одинакова при каждом запуске. */
  seed: 2024,
  /** Число отсчётов профиля силуэта при распределении шаров по площади поверхности. */
  profileSamples: 64,
} as const;

/** Звезда на верхушке: пятиконечный контур, выдавленный в объём. */
export const STAR_GEOMETRY = {
  points: 5,
  outerRadius: 0.42,
  innerRadius: 0.18,
  depth: 0.1,
  /** Скругление рёбер при выдавливании. */
  bevel: 0.02,
  /** Центр звезды: нижний луч слегка перекрывает верхушку ёлки. */
  y: TREE_TOP_Y + 0.3,
} as const;

/** Золотой угол в радианах — даёт равномерное азимутальное распределение без видимых спиралей. */
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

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

/** Детерминированный генератор псевдослучайных чисел в [0, 1) (mulberry32). */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Переводит долю `u ∈ [0, 1]` площади боковой поверхности ёлки (считая снизу)
 * в высоту `y` на отрезке [bottomY, topY]. Площадь кольца пропорциональна радиусу
 * силуэта, поэтому широкие нижние ярусы получают больше шаров, чем узкая верхушка.
 */
export function ornamentHeightAtSurfaceShare(u: number): number {
  const { bottomY, topY, profileSamples } = ORNAMENT_GEOMETRY;
  const dy = (topY - bottomY) / profileSamples;

  const weights = Array.from({ length: profileSamples }, (_, i) =>
    treeRadiusAt(bottomY + dy * (i + 0.5)),
  );
  const total = weights.reduce((sum, w) => sum + w, 0);
  const target = u * total;

  let accumulated = 0;
  for (let i = 0; i < profileSamples; i++) {
    if (accumulated + weights[i] >= target) {
      const within = weights[i] === 0 ? 0 : (target - accumulated) / weights[i];
      return bottomY + dy * (i + within);
    }
    accumulated += weights[i];
  }
  return topY;
}

/**
 * Позиции шаров в порядке появления: высоты распределены по равным долям площади
 * поверхности (по одному шару на долю), чтобы шары не сбивались в кучу и нижний ярус
 * был украшен не реже верхнего; азимут идёт по золотому углу, а порядок перемешан
 * фиксированным зерном — раскладка выглядит случайной, но стабильна между запусками.
 */
export function ornamentPositions(): Vector3[] {
  const { count, surfaceOffset, seed } = ORNAMENT_GEOMETRY;
  const random = seededRandom(seed);
  const share = 1 / count;

  const positions = Array.from({ length: count }, (_, i) => {
    const y = ornamentHeightAtSurfaceShare(share * (i + random()));
    const angle = i * GOLDEN_ANGLE + random() * share;
    const radius = treeRadiusAt(y) + surfaceOffset;
    return new Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  });

  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  return positions;
}

/**
 * Вершины контура звезды в плоскости XY, начиная с верхнего луча, по часовой стрелке:
 * чередуются внешний и внутренний радиусы — `2 * points` точек.
 */
export function starOutlinePoints(): Vector2[] {
  const { points, outerRadius, innerRadius } = STAR_GEOMETRY;
  const step = Math.PI / points;

  return Array.from({ length: points * 2 }, (_, i) => {
    const angle = Math.PI / 2 - step * i;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    return new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
  });
}
