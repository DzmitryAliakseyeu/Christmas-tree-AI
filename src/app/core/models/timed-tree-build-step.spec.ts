import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TimedTreeBuildStep } from './timed-tree-build-step';

const DURATION_MS = 500;

class TestStep extends TimedTreeBuildStep {
  readonly id = 'test';
  readonly durationMs = DURATION_MS;
}

describe('TimedTreeBuildStep', () => {
  let step: TestStep;

  beforeEach(() => {
    vi.useFakeTimers();
    step = new TestStep();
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

    vi.advanceTimersByTime(DURATION_MS - 1);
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

    vi.advanceTimersByTime(DURATION_MS);
    expect(step.state()).toBe('idle');
  });

  it('play() while playing resolves the previous promise and restarts the timer', async () => {
    const first = step.play();
    vi.advanceTimersByTime(DURATION_MS - 100);

    const second = step.play();
    await first;
    expect(step.state()).toBe('playing');

    vi.advanceTimersByTime(DURATION_MS - 1);
    expect(step.state()).toBe('playing');

    vi.advanceTimersByTime(1);
    await second;
    expect(step.state()).toBe('done');
  });
});
