import { Injectable, signal } from '@angular/core';
import { TreeBuildStep, TreeBuildStepState } from '../../../core/models/tree-build-step';

export const TRUNK_STEP_ID = 'trunk';
export const TRUNK_STEP_DURATION_MS = 800;

interface PendingPlayback {
  readonly timer: ReturnType<typeof setTimeout>;
  readonly resolve: () => void;
}

/**
 * Этап «ствол»: ствол вырастает снизу вверх.
 * Анимация выполняется средствами CSS по классу состояния; сервис лишь
 * переключает состояние и выдерживает паузу длиной `durationMs`.
 */
@Injectable({ providedIn: 'root' })
export class TrunkStep extends TreeBuildStep {
  readonly id = TRUNK_STEP_ID;
  readonly durationMs = TRUNK_STEP_DURATION_MS;

  private readonly stateSignal = signal<TreeBuildStepState>('idle');
  private pending: PendingPlayback | null = null;

  readonly state = this.stateSignal.asReadonly();

  play(): Promise<void> {
    this.cancelPending();
    this.stateSignal.set('playing');

    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        this.pending = null;
        this.stateSignal.set('done');
        resolve();
      }, this.durationMs);

      this.pending = { timer, resolve };
    });
  }

  reset(): void {
    this.cancelPending();
    this.stateSignal.set('idle');
  }

  private cancelPending(): void {
    if (!this.pending) {
      return;
    }
    clearTimeout(this.pending.timer);
    this.pending.resolve();
    this.pending = null;
  }
}
