import { Provider } from '@angular/core';
import { TREE_BUILD_STEPS } from '../../core/models/tree-build-steps.token';
import { BranchesStep } from './steps/branches.step';
import { GarlandStep } from './steps/garland.step';
import { TrunkStep } from './steps/trunk.step';

/**
 * Регистрирует этапы сборки ёлки в порядке воспроизведения.
 * Новый этап добавляется сюда одной строкой — оркестратор менять не нужно.
 */
export function provideTreeBuildSteps(): Provider[] {
  return [
    {
      provide: TREE_BUILD_STEPS,
      useFactory: (trunk: TrunkStep, branches: BranchesStep, garland: GarlandStep) => [
        trunk,
        branches,
        garland,
      ],
      deps: [TrunkStep, BranchesStep, GarlandStep],
    },
  ];
}
