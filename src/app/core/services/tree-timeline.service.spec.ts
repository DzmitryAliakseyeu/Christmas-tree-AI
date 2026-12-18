import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TreeBuildStep, TreeBuildStepState } from '../models/tree-build-step';
import { TREE_BUILD_STEPS } from '../models/tree-build-steps.token';
import { TreeTimelineService } from './tree-timeline.service';

/** Управляемый вручную этап: завершается только по вызову `finish()`. */
class ManualStep extends TreeBuildStep {
  readonly durationMs = 0;
  readonly state: WritableSignal<TreeBuildStepState> = signal<TreeBuildStepState>('idle');
  playCount = 0;
  resetCount = 0;

  private resolvePlay: (() => void) | null = null;

  constructor(readonly id: string) {
    super();
  }

  play(): Promise<void> {
    this.playCount++;
    this.state.set('playing');
    return new Promise<void>((resolve) => {
      this.resolvePlay = resolve;
    });
  }

  reset(): void {
    this.resetCount++;
    this.state.set('idle');
    this.resolvePlay?.();
    this.resolvePlay = null;
  }

  finish(): void {
    this.state.set('done');
    this.resolvePlay?.();
    this.resolvePlay = null;
  }
}

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe('TreeTimelineService', () => {
  let first: ManualStep;
  let second: ManualStep;
  let service: TreeTimelineService;

  beforeEach(() => {
    first = new ManualStep('first');
    second = new ManualStep('second');

    TestBed.configureTestingModule({
      providers: [{ provide: TREE_BUILD_STEPS, useValue: [first, second] }],
    });
    service = TestBed.inject(TreeTimelineService);
  });

  it('plays steps sequentially and completes', async () => {
    const run = service.play();

    expect(service.status()).toBe('running');
    expect(service.currentStepId()).toBe('first');
    expect(second.playCount).toBe(0);

    first.finish();
    await flush();
    expect(service.currentStepId()).toBe('second');

    second.finish();
    await run;
    expect(service.status()).toBe('completed');
    expect(service.currentStepId()).toBeNull();
  });

  it('ignores play() while already running', async () => {
    const run = service.play();
    await service.play();

    expect(first.playCount).toBe(1);

    first.finish();
    await flush();
    second.finish();
    await run;
  });

  it('reset() aborts the current run and does not start remaining steps', async () => {
    const run = service.play();
    service.reset();
    await run;

    expect(service.status()).toBe('idle');
    expect(first.resetCount).toBe(1);
    expect(second.resetCount).toBe(1);
    expect(second.playCount).toBe(0);
  });

  it('restart() resets steps and plays from the beginning', async () => {
    const firstRun = service.play();
    first.finish();
    await flush();

    const secondRun = service.restart();
    await firstRun;

    expect(first.resetCount).toBe(1);
    expect(first.playCount).toBe(2);
    expect(service.currentStepId()).toBe('first');

    first.finish();
    await flush();
    second.finish();
    await secondRun;
    expect(service.status()).toBe('completed');
  });
});
