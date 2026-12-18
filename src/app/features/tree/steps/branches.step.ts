import { Injectable } from '@angular/core';
import { TimedTreeBuildStep } from '../../../core/models/timed-tree-build-step';

export const BRANCHES_STEP_ID = 'branches';
export const BRANCHES_STEP_DURATION_MS = 1500;

/** Количество ярусов ветвей, снизу вверх. */
export const BRANCH_TIER_COUNT = 3;

/** Длительность анимации одного яруса. */
export const BRANCH_TIER_DURATION_MS = 600;

/**
 * Этап «ветви»: ярусы появляются каскадом снизу вверх.
 * Общая длительность = задержка последнего яруса + длительность яруса,
 * поэтому задержки вычисляются из `durationMs`, а не задаются отдельно.
 */
@Injectable({ providedIn: 'root' })
export class BranchesStep extends TimedTreeBuildStep {
  readonly id = BRANCHES_STEP_ID;
  readonly durationMs = BRANCHES_STEP_DURATION_MS;

  /** Длительность анимации одного яруса в миллисекундах. */
  readonly tierDurationMs = BRANCH_TIER_DURATION_MS;

  /**
   * Задержка старта яруса с индексом `index` (0 — нижний) в миллисекундах.
   * Ярусы распределены равномерно так, чтобы последний закончился ровно к `durationMs`.
   */
  tierDelayMs(index: number): number {
    const span = this.durationMs - this.tierDurationMs;
    return Math.round((span / (BRANCH_TIER_COUNT - 1)) * index);
  }
}
