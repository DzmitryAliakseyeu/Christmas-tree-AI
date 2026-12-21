import { describe, expect, it } from 'vitest';
import { GiftsStep } from './gifts.step';

describe('GiftsStep', () => {
  const step = new GiftsStep();

  it('pops the first gift immediately and the last one exactly at durationMs', () => {
    const total = 6;
    expect(step.popDelayMs(0, total)).toBe(0);
    expect(step.popDelayMs(total - 1, total) + step.popDurationMs).toBe(step.durationMs);
  });
});
