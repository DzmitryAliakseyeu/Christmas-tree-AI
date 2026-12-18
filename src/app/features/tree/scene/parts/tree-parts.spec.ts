import { Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BranchesStep } from '../../steps/branches.step';
import { GarlandStep } from '../../steps/garland.step';
import { TrunkStep } from '../../steps/trunk.step';
import { GARLAND_GLOW } from '../tree-scene.config';
import { BranchesPart } from './branches.part';
import { GarlandPart } from './garland.part';
import { TrunkPart } from './trunk.part';

describe('TrunkPart', () => {
  it('grows along Y from hidden to full height', () => {
    const step = new TrunkStep();
    const part = new TrunkPart(step);

    expect(part.object.visible).toBe(false);

    part.update(step.durationMs / 2, 0);
    expect(part.object.visible).toBe(true);
    expect(part.object.scale.y).toBeGreaterThan(0);
    expect(part.object.scale.y).toBeLessThan(1);

    part.update(step.durationMs, 0);
    expect(part.object.scale.y).toBeCloseTo(1);
  });
});

describe('BranchesPart', () => {
  it('reveals tiers in a bottom-to-top cascade', () => {
    const step = new BranchesStep();
    const part = new BranchesPart(step);
    const tiers = part.object.children;

    part.update(step.tierDelayMs(1) - 1, 0);
    expect(tiers[0].visible).toBe(true);
    expect(tiers[0].scale.x).toBeGreaterThan(0.5);
    expect(tiers[1].visible).toBe(false);
    expect(tiers[2].visible).toBe(false);

    part.update(step.durationMs, 0);
    tiers.forEach((tier) => expect(tier.scale.x).toBeCloseTo(1));
  });
});

describe('GarlandPart', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('lights bulbs sequentially and twinkles with phase offsets once done', async () => {
    const step = new GarlandStep();
    const part = new GarlandPart(step);
    const bulbs = part.object.children as Mesh<SphereGeometry, MeshStandardMaterial>[];
    const total = bulbs.length;

    part.update(step.bulbDelayMs(1, total) + step.bulbDurationMs, 0);
    expect(bulbs[0].visible).toBe(true);
    expect(bulbs[0].material.emissiveIntensity).toBeCloseTo(GARLAND_GLOW.intensity);
    expect(bulbs[total - 1].visible).toBe(false);

    const played = step.play();
    await vi.advanceTimersByTimeAsync(step.durationMs);
    await played;
    expect(step.state()).toBe('done');

    part.update(step.durationMs, 0);
    const intensities = bulbs.map((b) => b.material.emissiveIntensity);
    expect(new Set(intensities.map((v) => v.toFixed(3))).size).toBeGreaterThan(1);
    const min = GARLAND_GLOW.intensity * GARLAND_GLOW.twinkleMin;
    intensities.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(min - 1e-9);
      expect(v).toBeLessThanOrEqual(GARLAND_GLOW.intensity + 1e-9);
    });
  });
});
