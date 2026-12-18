import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TRUNK_STEP_DURATION_MS, TrunkStep } from './trunk.step';

describe('TrunkStep', () => {
  let step: TrunkStep;

  beforeEach(() => {
    vi.useFakeTimers();
    step = new TrunkStep();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts idle', () => {
    expect(step.state()).toBe('idle');
  });

  it('goes playing → done after durationMs and resolves', async () => {
    const played = step.play();
    expect(step.state()).toBe('playing');

    vi.advanceTimersByTime(TRUNK_STEP_DURATION_MS - 1);
    expect(step.state()).toBe('playing');

    vi.advanceTimersByTime(1);
    await played;
    expect(step.state()).toBe('done');
  });

  it('reset during playback resolves the pending promise and returns to idle', async () => {
    const played = step.play();
    step.reset();

    await played;
    expect(step.state()).toBe('idle');

    vi.advanceTimersByTime(TRUNK_STEP_DURATION_MS);
    expect(step.state()).toBe('idle');
  });
});
