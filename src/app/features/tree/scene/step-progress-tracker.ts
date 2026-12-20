import { TreeBuildStep, TreeBuildStepState } from '../../../core/models/tree-build-step';

/**
 * Переводит дискретное состояние этапа (`idle | playing | done`) в непрерывное
 * время, прошедшее с начала этапа, — для покадровой анимации в 3D.
 *
 * Момент старта фиксируется при первом кадре в состоянии `playing`
 * (как CSS-анимация стартует при появлении класса). `idle` → 0,
 * `done` → `durationMs`. Переход `done → playing` трактуется как перезапуск.
 */
export class StepProgressTracker {
  private startedAtMs: number | null = null;
  private lastState: TreeBuildStepState = 'idle';

  constructor(private readonly step: TreeBuildStep) {}

  /** Время с начала этапа в миллисекундах, ограниченное `durationMs`. */
  elapsedMs(nowMs: number): number {
    const state = this.step.state();
    if (state !== 'playing' || this.lastState === 'done') {
      this.startedAtMs = null;
    }
    this.lastState = state;

    switch (state) {
      case 'idle':
        return 0;
      case 'done':
        return this.step.durationMs;
      case 'playing':
        this.startedAtMs ??= nowMs;
        return Math.min(nowMs - this.startedAtMs, this.step.durationMs);
    }
  }

  /** Сбрасывает зафиксированный момент старта (при перезапуске таймлайна). */
  reset(): void {
    this.startedAtMs = null;
    this.lastState = 'idle';
  }
}
