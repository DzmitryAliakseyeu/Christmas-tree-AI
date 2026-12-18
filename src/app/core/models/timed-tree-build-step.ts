import { signal } from '@angular/core';
import { TreeBuildStep, TreeBuildStepState } from './tree-build-step';

interface PendingPlayback {
  readonly timer: ReturnType<typeof setTimeout>;
  readonly resolve: () => void;
}

/**
 * Этап, анимация которого целиком выполняется средствами CSS по классу состояния.
 *
 * Класс лишь переключает `state` (`idle → playing → done`) и выдерживает паузу
 * длиной `durationMs`; визуал задаётся в SCSS компонента по классам вида
 * `tree__<часть>--playing`. Наследуют конкретные этапы (ствол, ветви, …),
 * которым достаточно объявить `id` и `durationMs` и, при необходимости,
 * данные для шаблона. Вызывается `TreeTimelineService` через контракт `TreeBuildStep`.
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

  private cancelPending(): void {
    if (!this.pending) {
      return;
    }
    clearTimeout(this.pending.timer);
    this.pending.resolve();
    this.pending = null;
  }
}
