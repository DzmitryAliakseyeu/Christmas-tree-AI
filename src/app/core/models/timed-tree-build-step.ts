import { signal } from '@angular/core';
import { TreeBuildStep, TreeBuildStepState } from './tree-build-step';

interface PendingPlayback {
  readonly timer: ReturnType<typeof setTimeout>;
  readonly resolve: () => void;
}

/**
 * Этап с чисто визуальной анимацией, которой управляет время, а не логика.
 *
 * Класс лишь переключает `state` (`idle → playing → done`) и выдерживает паузу
 * длиной `durationMs`; как этап выглядит — задаёт соответствующий `TreePart`,
 * получающий прошедшее время от сцены. Наследуют конкретные этапы (ствол, ветви, …),
 * которым достаточно объявить `id` и `durationMs` и, при необходимости, тайминги
 * отдельных элементов. Вызывается `TreeTimelineService` через контракт `TreeBuildStep`.
 */
export abstract class TimedTreeBuildStep extends TreeBuildStep {
  private readonly stateSignal = signal<TreeBuildStepState>('idle');
  private pending: PendingPlayback | null = null;

  readonly state = this.stateSignal.asReadonly();

  /**
   * Переводит этап в `playing` и через `durationMs` — в `done`.
   * Повторный вызов во время воспроизведения перезапускает таймер,
   * разрешая предыдущий промис немедленно.
   */
  play(): Promise<void> {
    this.cancelPending();
    this.stateSignal.set('playing');

    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        this.pending = null;
        this.stateSignal.set('done');
        resolve();
      }, this.durationMs);

      this.pending = { timer, resolve };
    });
  }

  /** Останавливает таймер, разрешает ожидающий промис и возвращает этап в `idle`. */
  reset(): void {
    this.cancelPending();
    this.stateSignal.set('idle');
  }

  /**
   * Задержка старта элемента с индексом `index` из `total` в миллисекундах.
   * Элементы распределены равномерно так, чтобы последний, длящийся `itemDurationMs`,
   * закончился ровно к `durationMs`. Для одного элемента задержка равна 0.
   */
  protected staggerDelayMs(index: number, total: number, itemDurationMs: number): number {
    if (total <= 1) {
      return 0;
    }
    const span = this.durationMs - itemDurationMs;
    return Math.round((span / (total - 1)) * index);
  }

  private cancelPending(): void {
    if (!this.pending) {
      return;
    }
    clearTimeout(this.pending.timer);
    this.pending.resolve();
    this.pending = null;
  }
}
