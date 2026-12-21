import { Injectable } from '@angular/core';
import { TimedTreeBuildStep } from '../../../core/models/timed-tree-build-step';

export const ORNAMENTS_STEP_ID = 'ornaments';
export const ORNAMENTS_STEP_DURATION_MS = 1600;

/** Длительность падения одного шара на место. */
export const ORNAMENT_DROP_DURATION_MS = 550;

/**
 * Этап «игрушки»: шары один за другим падают на ветви и слегка подпрыгивают.
 * Порядок появления задаётся порядком позиций в `ornamentPositions()` —
 * они рассыпаны по ёлке, поэтому шары появляются вразнобой, а не волной.
 */
@Injectable({ providedIn: 'root' })
export class OrnamentsStep extends TimedTreeBuildStep {
  readonly id = ORNAMENTS_STEP_ID;
  readonly durationMs = ORNAMENTS_STEP_DURATION_MS;

  /** Длительность падения одного шара в миллисекундах. */
  readonly dropDurationMs = ORNAMENT_DROP_DURATION_MS;

  /**
   * Задержка падения шара с индексом `index` из `total` в миллисекундах.
   * Шары распределены равномерно так, чтобы последний приземлился ровно к `durationMs`.
   */
  dropDelayMs(index: number, total: number): number {
    return this.staggerDelayMs(index, total, this.dropDurationMs);
  }
}
