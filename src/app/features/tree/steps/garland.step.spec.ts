import { describe, expect, it } from 'vitest';
import { GarlandStep } from './garland.step';

describe('GarlandStep', () => {
  const step = new GarlandStep();

  it('lights the first bulb immediately', () => {
    expect(step.bulbDelayMs(0, 13)).toBe(0);
  });

  it('spreads bulbs evenly so the last one finishes exactly at durationMs', () => {
    const total = 13;
    expect(step.bulbDelayMs(total - 1, total) + step.bulbDurationMs).toBe(step.durationMs);

    const gaps = Array.from(
      { length: total - 1 },
      (_, i) => step.bulbDelayMs(i + 1, total) - step.bulbDelayMs(i, total),
    );
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
  });

  it('returns zero delay for a single bulb', () => {
    expect(step.bulbDelayMs(0, 1)).toBe(0);
  });
});
