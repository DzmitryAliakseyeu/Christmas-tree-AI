import { signal, WritableSignal } from '@angular/core';
import { describe, expect, it } from 'vitest';
import { TreeBuildStep, TreeBuildStepState } from '../../../core/models/tree-build-step';
import { StepProgressTracker } from './step-progress-tracker';

class StubStep extends TreeBuildStep {
  readonly id = 'stub';
  readonly durationMs = 1000;
  readonly state: WritableSignal<TreeBuildStepState> = signal<TreeBuildStepState>('idle');
  play(): Promise<void> {
    return Promise.resolve();
  }
  reset(): void {
    this.state.set('idle');
  }
}

describe('StepProgressTracker', () => {
  it('returns 0 while idle and durationMs when done', () => {
    const step = new StubStep();
    const tracker = new StepProgressTracker(step);

    expect(tracker.elapsedMs(5000)).toBe(0);
    step.state.set('done');
    expect(tracker.elapsedMs(5000)).toBe(step.durationMs);
  });

  it('measures elapsed time from the first frame seen in playing state, clamped to durationMs', () => {
    const step = new StubStep();
    const tracker = new StepProgressTracker(step);
    step.state.set('playing');

    expect(tracker.elapsedMs(10_000)).toBe(0);
    expect(tracker.elapsedMs(10_400)).toBe(400);
    expect(tracker.elapsedMs(12_000)).toBe(step.durationMs);
  });

  it('restarts the clock after a done → playing transition', () => {
    const step = new StubStep();
    const tracker = new StepProgressTracker(step);

    step.state.set('playing');
    tracker.elapsedMs(0);
    step.state.set('done');
    tracker.elapsedMs(2000);

    step.state.set('playing');
    expect(tracker.elapsedMs(3000)).toBe(0);
    expect(tracker.elapsedMs(3250)).toBe(250);
  });

  it('reset() forgets the start time so the next playing frame starts from 0', () => {
    const step = new StubStep();
    const tracker = new StepProgressTracker(step);

    step.state.set('playing');
    tracker.elapsedMs(0);
    tracker.reset();

    expect(tracker.elapsedMs(700)).toBe(0);
  });
});
