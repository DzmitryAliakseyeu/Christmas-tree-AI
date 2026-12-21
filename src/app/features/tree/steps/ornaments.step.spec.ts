import { describe, expect, it } from 'vitest';
import { OrnamentsStep } from './ornaments.step';

describe('OrnamentsStep', () => {
  const step = new OrnamentsStep();

  it('drops the first ornament immediately and the last one exactly at durationMs', () => {
    const total = 24;
    expect(step.dropDelayMs(0, total)).toBe(0);
    expect(step.dropDelayMs(total - 1, total) + step.dropDurationMs).toBe(step.durationMs);
  });

  it('keeps delays non-decreasing across ornaments', () => {
    const total = 24;
    for (let i = 1; i < total; i++) {
      expect(step.dropDelayMs(i, total)).toBeGreaterThanOrEqual(step.dropDelayMs(i - 1, total));
    }
  });
});
