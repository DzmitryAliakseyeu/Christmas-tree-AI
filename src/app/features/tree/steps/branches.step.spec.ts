import { describe, expect, it } from 'vitest';
import { BRANCH_TIER_COUNT, BranchesStep } from './branches.step';

describe('BranchesStep', () => {
  const step = new BranchesStep();

  it('starts the bottom tier immediately', () => {
    expect(step.tierDelayMs(0)).toBe(0);
  });

  it('spreads tiers evenly so the last one finishes exactly at durationMs', () => {
    const last = BRANCH_TIER_COUNT - 1;
    expect(step.tierDelayMs(last) + step.tierDurationMs).toBe(step.durationMs);

    const gaps = Array.from(
      { length: last },
      (_, i) => step.tierDelayMs(i + 1) - step.tierDelayMs(i),
    );
    expect(new Set(gaps).size).toBe(1);
  });
});
