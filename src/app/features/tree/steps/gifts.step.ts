import { Injectable } from '@angular/core';
import { TimedTreeBuildStep } from '../../../core/models/timed-tree-build-step';

export const GIFTS_STEP_ID = 'gifts';
export const GIFTS_STEP_DURATION_MS = 1800;

/** Длительность появления одного подарка. */
export const GIFT_POP_DURATION_MS = 600;

/**
 * Этап «подарки»: коробки одна за другой «выпрыгивают» из-под ёлки.
 * Запускается после этапа снегопада — когда первая снежинка достигла земли.
 */
@Injectable({ providedIn: 'root' })
export class GiftsStep extends TimedTreeBuildStep {
  readonly id = GIFTS_STEP_ID;
  readonly durationMs = GIFTS_STEP_DURATION_MS;

  /** Длительность появления одного подарка в миллисекундах. */
  readonly popDurationMs = GIFT_POP_DURATION_MS;

  /**
   * Задержка появления подарка с индексом `index` из `total` в миллисекундах.
   * Подарки распределены равномерно так, чтобы последний появился ровно к `durationMs`.
   */
  popDelayMs(index: number, total: number): number {
    return this.staggerDelayMs(index, total, this.popDurationMs);
  }
}
