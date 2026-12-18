import { Injectable } from '@angular/core';
import { TimedTreeBuildStep } from '../../../core/models/timed-tree-build-step';

export const GARLAND_STEP_ID = 'garland';
export const GARLAND_STEP_DURATION_MS = 1200;

/** Длительность зажигания одной лампочки. */
export const GARLAND_BULB_DURATION_MS = 300;

/** Период мерцания гирлянды после завершения этапа. */
export const GARLAND_TWINKLE_PERIOD_MS = 1600;

/**
 * Этап «гирлянда»: лампочки зажигаются по очереди вдоль ярусов, снизу вверх.
 * После завершения этапа гирлянда продолжает мерцать (CSS по классу `--done`).
 */
@Injectable({ providedIn: 'root' })
export class GarlandStep extends TimedTreeBuildStep {
  readonly id = GARLAND_STEP_ID;
  readonly durationMs = GARLAND_STEP_DURATION_MS;

  /** Длительность зажигания одной лампочки в миллисекундах. */
  readonly bulbDurationMs = GARLAND_BULB_DURATION_MS;

  /** Период мерцания гирлянды после завершения этапа в миллисекундах. */
  readonly twinklePeriodMs = GARLAND_TWINKLE_PERIOD_MS;

  /**
   * Задержка зажигания лампочки с индексом `index` из `total` в миллисекундах.
   * Лампочки распределены равномерно так, чтобы последняя зажглась ровно к `durationMs`.
   */
  bulbDelayMs(index: number, total: number): number {
    if (total <= 1) {
      return 0;
    }
    const span = this.durationMs - this.bulbDurationMs;
    return Math.round((span / (total - 1)) * index);
  }
}
