import { ExtrudeGeometry, Mesh, MeshStandardMaterial, PointLight, SphereGeometry } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BranchesStep } from '../../steps/branches.step';
import { GarlandStep } from '../../steps/garland.step';
import { GiftsStep } from '../../steps/gifts.step';
import { OrnamentsStep } from '../../steps/ornaments.step';
import { StarStep } from '../../steps/star.step';
import { TrunkStep } from '../../steps/trunk.step';
import { GIFTS, giftPosition, ORNAMENT_GEOMETRY, ornamentPositions } from '../../tree-geometry';
import { GARLAND_GLOW, STAR_GLOW } from '../tree-scene.config';
import { BranchesPart } from './branches.part';
import { GarlandPart } from './garland.part';
import { GiftsPart } from './gifts.part';
import { OrnamentsPart } from './ornaments.part';
import { StarPart } from './star.part';
import { TrunkPart } from './trunk.part';

describe('TrunkPart', () => {
  it('grows along Y from hidden to full height', () => {
    const step = new TrunkStep();
    const part = new TrunkPart(step);

    expect(part.object.visible).toBe(false);

    part.update(step.durationMs / 2);
    expect(part.object.visible).toBe(true);
    expect(part.object.scale.y).toBeGreaterThan(0);
    expect(part.object.scale.y).toBeLessThan(1);

    part.update(step.durationMs);
    expect(part.object.scale.y).toBeCloseTo(1);
  });
});

describe('BranchesPart', () => {
  it('reveals tiers in a bottom-to-top cascade', () => {
    const step = new BranchesStep();
    const part = new BranchesPart(step);
    const tiers = part.object.children;

    part.update(step.tierDelayMs(1) - 1);
    expect(tiers[0].visible).toBe(true);
    expect(tiers[0].scale.x).toBeGreaterThan(0.5);
    expect(tiers[1].visible).toBe(false);
    expect(tiers[2].visible).toBe(false);

    part.update(step.durationMs);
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

describe('OrnamentsPart', () => {
  it('drops each ornament from above onto its rest position in staggered order', () => {
    const step = new OrnamentsStep();
    const part = new OrnamentsPart(step);
    const ornaments = part.object.children;
    const rest = ornamentPositions();
    const total = ornaments.length;

    expect(total).toBe(ORNAMENT_GEOMETRY.count);
    ornaments.forEach((o) => expect(o.visible).toBe(false));

    part.update(step.dropDelayMs(1, total) - 1);
    expect(ornaments[0].visible).toBe(true);
    expect(ornaments[0].position.y).toBeGreaterThan(rest[0].y);
    expect(ornaments[0].position.y).toBeLessThanOrEqual(rest[0].y + ORNAMENT_GEOMETRY.dropHeight);
    expect(ornaments[1].visible).toBe(false);

    part.update(step.durationMs);
    ornaments.forEach((o, i) => {
      expect(o.visible).toBe(true);
      expect(o.scale.x).toBeCloseTo(1);
      expect(o.position.y).toBeCloseTo(rest[i].y);
      expect(o.position.x).toBeCloseTo(rest[i].x);
      expect(o.position.z).toBeCloseTo(rest[i].z);
    });
  });
});

describe('StarPart', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('spins into place while growing, then pulses its glow and light once done', async () => {
    const step = new StarStep();
    const part = new StarPart(step);
    const star = part.object.children.find((c) => c instanceof Mesh) as Mesh<
      ExtrudeGeometry,
      MeshStandardMaterial
    >;
    const light = part.object.children.find((c) => c instanceof PointLight) as PointLight;

    expect(part.object.visible).toBe(false);
    expect(light.intensity).toBe(0);

    part.update(step.durationMs / 2, 0);
    expect(part.object.visible).toBe(true);
    expect(star.rotation.y).toBeGreaterThan(0);
    expect(star.material.emissiveIntensity).toBeGreaterThan(0);
    expect(star.material.emissiveIntensity).toBeLessThan(STAR_GLOW.intensity);

    part.update(step.durationMs, 0);
    expect(part.object.scale.x).toBeCloseTo(1);
    expect(star.rotation.y).toBeCloseTo(0);
    expect(star.material.emissiveIntensity).toBeCloseTo(STAR_GLOW.intensity);
    expect(light.intensity).toBeCloseTo(STAR_GLOW.light.intensity);

    const played = step.play();
    await vi.advanceTimersByTimeAsync(step.durationMs);
    await played;

    const samples = [0, 0.25, 0.5, 0.75].map((phase) => {
      part.update(step.durationMs, phase * step.pulsePeriodMs);
      return star.material.emissiveIntensity;
    });
    const min = STAR_GLOW.intensity * STAR_GLOW.pulseMin;
    expect(new Set(samples.map((v) => v.toFixed(3))).size).toBeGreaterThan(1);
    samples.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(min - 1e-9);
      expect(v).toBeLessThanOrEqual(STAR_GLOW.intensity + 1e-9);
    });
  });
});

describe('GiftsPart', () => {
  it('pops gifts one by one around the trunk and settles them on their rotation', () => {
    const step = new GiftsStep();
    const part = new GiftsPart(step);
    const boxes = part.object.children;
    const total = boxes.length;

    expect(total).toBe(GIFTS.length);
    boxes.forEach((box) => expect(box.visible).toBe(false));

    part.update(step.popDelayMs(1, total) - 1);
    expect(boxes[0].visible).toBe(true);
    expect(boxes[0].scale.x).toBeGreaterThan(0.5);
    expect(boxes[0].rotation.y).not.toBeCloseTo(GIFTS[0].rotationY);
    expect(boxes[1].visible).toBe(false);

    part.update(step.durationMs);
    boxes.forEach((box, i) => {
      expect(box.scale.x).toBeCloseTo(1);
      expect(box.rotation.y).toBeCloseTo(GIFTS[i].rotationY);
      expect(box.position.y).toBe(0);
      expect(box.position.distanceTo(giftPosition(GIFTS[i]))).toBeCloseTo(0);
    });
  });
});
