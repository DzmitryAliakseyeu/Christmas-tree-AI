import { describe, expect, it } from 'vitest';
import {
  BRANCH_TIERS,
  GARLAND_GEOMETRY,
  garlandBulbPositions,
  treeRadiusAt,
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
