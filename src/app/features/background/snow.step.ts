import { Injectable } from '@angular/core';
import { TimedTreeBuildStep } from '../../core/models/timed-tree-build-step';
import { snowGroundReachedMs } from './snow.config';

export const SNOW_STEP_ID = 'snow';

/**
 * Этап «снегопад»: снег начинает идти при переходе в `playing` и не прекращается
 * после завершения этапа. Этап считается выполненным в момент, когда первая
 * снежинка достигает нижней границы экрана — следующий этап (подарки) стартует
 * ровно тогда. Визуал — `SnowComponent`, читающий `state`.
 */
@Injectable({ providedIn: 'root' })
export class SnowStep extends TimedTreeBuildStep {
  readonly id = SNOW_STEP_ID;
  readonly durationMs = snowGroundReachedMs();
}
