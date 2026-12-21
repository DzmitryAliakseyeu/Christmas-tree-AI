import { Injectable } from '@angular/core';
import { TimedTreeBuildStep } from '../../../core/models/timed-tree-build-step';

export const STAR_STEP_ID = 'star';
export const STAR_STEP_DURATION_MS = 1000;

/** Период пульсации свечения звезды после завершения этапа. */
export const STAR_PULSE_PERIOD_MS = 2400;

/**
 * Этап «звезда»: финальный элемент — звезда вырастает на верхушке, докручиваясь
 * на место, и после завершения этапа мягко пульсирует (см. `StarPart`).
 */
@Injectable({ providedIn: 'root' })
export class StarStep extends TimedTreeBuildStep {
  readonly id = STAR_STEP_ID;
  readonly durationMs = STAR_STEP_DURATION_MS;

  /** Период пульсации свечения после завершения этапа в миллисекундах. */
  readonly pulsePeriodMs = STAR_PULSE_PERIOD_MS;
}
