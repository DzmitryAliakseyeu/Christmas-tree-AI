import { InjectionToken } from '@angular/core';
import { TreeBuildStep } from './tree-build-step';

/**
 * Упорядоченный список этапов сборки ёлки.
 * Порядок элементов определяет порядок воспроизведения в `TreeTimelineService`.
 */
export const TREE_BUILD_STEPS = new InjectionToken<readonly TreeBuildStep[]>('TREE_BUILD_STEPS');
