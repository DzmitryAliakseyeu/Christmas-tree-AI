import { Provider } from '@angular/core';
import { TREE_BUILD_STEPS } from '../../core/models/tree-build-steps.token';
import { BranchesStep } from './steps/branches.step';
import { GarlandStep } from './steps/garland.step';
import { OrnamentsStep } from './steps/ornaments.step';
import { StarStep } from './steps/star.step';
import { TrunkStep } from './steps/trunk.step';

/**
 * Регистрирует этапы сборки ёлки в порядке воспроизведения.
 * Новый этап добавляется сюда одной строкой — оркестратор менять не нужно.
 */
export function provideTreeBuildSteps(): Provider[] {
  return [
    {
      provide: TREE_BUILD_STEPS,
      useFactory: (
        trunk: TrunkStep,
        branches: BranchesStep,
        garland: GarlandStep,
        ornaments: OrnamentsStep,
        star: StarStep,
      ) => [trunk, branches, garland, ornaments, star],
      deps: [TrunkStep, BranchesStep, GarlandStep, OrnamentsStep, StarStep],
    },
  ];
}
