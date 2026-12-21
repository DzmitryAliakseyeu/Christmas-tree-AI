import { describe, expect, it } from 'vitest';
import {
  BRANCH_TIERS,
  GARLAND_GEOMETRY,
  garlandBulbPositions,
  GIFTS,
  giftPosition,
  ORNAMENT_GEOMETRY,
  ornamentHeightAtSurfaceShare,
  ornamentPositions,
  STAR_GEOMETRY,
  starOutlinePoints,
  treeRadiusAt,
  TRUNK_GEOMETRY,
} from './tree-geometry';

describe('treeRadiusAt', () => {
  it('is zero outside the tiers', () => {
    expect(treeRadiusAt(BRANCH_TIERS[0].baseY - 0.1)).toBe(0);
    const top = BRANCH_TIERS[BRANCH_TIERS.length - 1];
    expect(treeRadiusAt(top.baseY + top.height + 0.1)).toBe(0);
  });

  it('takes the outer surface where tiers overlap', () => {
    const [lower, upper] = BRANCH_TIERS;
    const lowerAtUpperBase = lower.radius * (1 - (upper.baseY - lower.baseY) / lower.height);
    expect(treeRadiusAt(upper.baseY)).toBeCloseTo(Math.max(lowerAtUpperBase, upper.radius));
  });
});

describe('garlandBulbPositions', () => {
  const positions = garlandBulbPositions();

  it('produces the configured number of bulbs rising from bottom to top', () => {
    expect(positions).toHaveLength(GARLAND_GEOMETRY.bulbCount);
    expect(positions[0].y).toBeCloseTo(GARLAND_GEOMETRY.bottomY);
    expect(positions[positions.length - 1].y).toBeCloseTo(GARLAND_GEOMETRY.topY);
    for (let i = 1; i < positions.length; i++) {
      expect(positions[i].y).toBeGreaterThan(positions[i - 1].y);
    }
  });

  it('keeps every bulb just outside the tree surface', () => {
    for (const p of positions) {
      const radial = Math.hypot(p.x, p.z);
      expect(radial).toBeCloseTo(treeRadiusAt(p.y) + GARLAND_GEOMETRY.surfaceOffset);
    }
  });
});

describe('ornamentHeightAtSurfaceShare', () => {
  it('maps the full share range onto [bottomY, topY] monotonically', () => {
    const { bottomY, topY } = ORNAMENT_GEOMETRY;
    expect(ornamentHeightAtSurfaceShare(0)).toBeCloseTo(bottomY);
    expect(ornamentHeightAtSurfaceShare(1)).toBeCloseTo(topY);

    let previous: number = bottomY;
    for (let u = 0.05; u < 1; u += 0.05) {
      const y = ornamentHeightAtSurfaceShare(u);
      expect(y).toBeGreaterThan(previous);
      previous = y;
    }
  });

  it('places the median below the geometric middle because the tree is wider at the bottom', () => {
    const { bottomY, topY } = ORNAMENT_GEOMETRY;
    expect(ornamentHeightAtSurfaceShare(0.5)).toBeLessThan((bottomY + topY) / 2);
  });
});

describe('ornamentPositions', () => {
  const positions = ornamentPositions();

  it('is deterministic and produces the configured number of ornaments', () => {
    expect(positions).toHaveLength(ORNAMENT_GEOMETRY.count);
    expect(ornamentPositions()).toEqual(positions);
  });

  it('puts one ornament into each equal-area share, in shuffled order', () => {
    const { count } = ORNAMENT_GEOMETRY;
    const bounds = Array.from({ length: count + 1 }, (_, i) =>
      ornamentHeightAtSurfaceShare(i / count),
    );
    const shares = positions.map((p) =>
      bounds.findIndex((b, i) => p.y >= b && p.y < bounds[i + 1]),
    );

    expect(new Set(shares).size).toBe(count);
    expect(shares).not.toEqual([...shares].sort((a, b) => a - b));
  });

  it('decorates the exposed part of the lowest tier at least as densely as the rest', () => {
    const { bottomY, topY, count } = ORNAMENT_GEOMETRY;
    const lowerTop = BRANCH_TIERS[1].baseY;
    const onLowerTier = positions.filter((p) => p.y < lowerTop).length;
    const heightShare = (lowerTop - bottomY) / (topY - bottomY);

    expect(onLowerTier).toBeGreaterThan(count * heightShare);
  });

  it('keeps every ornament just outside the tree surface', () => {
    for (const p of positions) {
      expect(Math.hypot(p.x, p.z)).toBeCloseTo(treeRadiusAt(p.y) + ORNAMENT_GEOMETRY.surfaceOffset);
    }
  });
});

describe('starOutlinePoints', () => {
  const points = starOutlinePoints();

  it('starts at the top ray and alternates outer and inner radii', () => {
    const { points: rays, outerRadius, innerRadius } = STAR_GEOMETRY;
    expect(points).toHaveLength(rays * 2);
    expect(points[0].x).toBeCloseTo(0);
    expect(points[0].y).toBeCloseTo(outerRadius);
    points.forEach((p, i) => {
      expect(p.length()).toBeCloseTo(i % 2 === 0 ? outerRadius : innerRadius);
    });
  });
});

describe('GIFTS', () => {
  /** Высота поверхности нижнего яруса над землёй на расстоянии `distance` от центра. */
  function tierHeightAt(distance: number): number {
    const [tier] = BRANCH_TIERS;
    return tier.baseY + tier.height * (1 - distance / tier.radius);
  }

  it('places every gift outside the trunk and fully under the lowest tier', () => {
    for (const gift of GIFTS) {
      const halfDiagonal = Math.hypot(gift.width, gift.depth) / 2;
      expect(gift.distance - halfDiagonal).toBeGreaterThan(TRUNK_GEOMETRY.radiusBottom);
      expect(gift.height).toBeLessThan(tierHeightAt(gift.distance + halfDiagonal));
      expect(giftPosition(gift).y).toBe(0);
    }
  });
});
