import { inject, Injectable, signal } from '@angular/core';
import { TREE_BUILD_STEPS } from '../models/tree-build-steps.token';

/** Состояние таймлайна в целом. */
export type TreeTimelineStatus = 'idle' | 'running' | 'completed';

/**
 * Оркестратор сборки ёлки.
 *
 * Последовательно воспроизводит этапы из `TREE_BUILD_STEPS`, ожидая завершения
 * каждого перед запуском следующего. Поддерживает сброс и перезапуск: если во
 * время воспроизведения вызван `reset()`, текущий прогон прерывается и его
 * оставшиеся этапы не запускаются.
 */
@Injectable({ providedIn: 'root' })
export class TreeTimelineService {
  private readonly steps = inject(TREE_BUILD_STEPS);

  private readonly statusSignal = signal<TreeTimelineStatus>('idle');
  private readonly currentStepIdSignal = signal<string | null>(null);

  /** Идентификатор активного прогона; инкремент инвалидирует запущенные ранее циклы. */
  private runId = 0;

  /** Текущее состояние таймлайна. */
  readonly status = this.statusSignal.asReadonly();

  /** Идентификатор этапа, который анимируется прямо сейчас, или `null`. */
  readonly currentStepId = this.currentStepIdSignal.asReadonly();

  /**
   * Запускает последовательное воспроизведение всех этапов.
   * Повторный вызов во время работы игнорируется.
   * Разрешается после завершения последнего этапа либо после прерывания через `reset()`.
   */
  async play(): Promise<void> {
    if (this.statusSignal() === 'running') {
      return;
    }

    const runId = ++this.runId;
    this.statusSignal.set('running');

    for (const step of this.steps) {
      if (runId !== this.runId) {
        return;
      }
      this.currentStepIdSignal.set(step.id);
      await step.play();
    }

    if (runId === this.runId) {
      this.currentStepIdSignal.set(null);
      this.statusSignal.set('completed');
    }
  }

  /** Прерывает текущий прогон и мгновенно сбрасывает все этапы в начальное состояние. */
  reset(): void {
    this.runId++;
    for (const step of this.steps) {
      step.reset();
    }
    this.currentStepIdSignal.set(null);
    this.statusSignal.set('idle');
  }

  /** Сбрасывает и сразу запускает сборку заново. */
  restart(): Promise<void> {
    this.reset();
    return this.play();
  }
}
