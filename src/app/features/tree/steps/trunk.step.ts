import { Injectable } from '@angular/core';
import { TimedTreeBuildStep } from '../../../core/models/timed-tree-build-step';

export const TRUNK_STEP_ID = 'trunk';
export const TRUNK_STEP_DURATION_MS = 800;

/** Этап «ствол»: ствол вырастает снизу вверх. */
@Injectable({ providedIn: 'root' })
export class TrunkStep extends TimedTreeBuildStep {
  readonly id = TRUNK_STEP_ID;
  readonly durationMs = TRUNK_STEP_DURATION_MS;
}
