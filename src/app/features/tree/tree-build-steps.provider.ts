import { Provider } from '@angular/core';
import { TREE_BUILD_STEPS } from '../../core/models/tree-build-steps.token';
import { TrunkStep } from './steps/trunk.step';

/**
 * Регистрирует этапы сборки ёлки в порядке воспроизведения.
 * Новый этап добавляется сюда одной строкой — оркестратор менять не нужно.
 */
export function provideTreeBuildSteps(): Provider[] {
  return [
    {
      provide: TREE_BUILD_STEPS,
      useFactory: (trunk: TrunkStep) => [trunk],
      deps: [TrunkStep],
    },
  ];
}
