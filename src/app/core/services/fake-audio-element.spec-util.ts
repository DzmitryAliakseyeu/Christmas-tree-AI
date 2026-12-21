import { vi } from 'vitest';

/**
 * Заглушка `HTMLAudioElement` для тестов: jsdom не воспроизводит медиа.
 * `play()` разрешается или отклоняется в зависимости от `playRejection`.
 */
export class FakeAudioElement extends EventTarget {
  src = '';
  loop = false;
  preload = '';
  volume = 1;
  paused = true;

  /** Ошибка, которой будет отклонён следующий `play()`; `null` — успех. */
  playRejection: Error | null = null;

  readonly load = vi.fn();
  readonly removeAttribute = vi.fn((name: string) => {
    if (name === 'src') {
      this.src = '';
    }
  });

  readonly play = vi.fn((): Promise<void> => {
    if (this.playRejection) {
      return Promise.reject(this.playRejection);
    }
    this.paused = false;
    return Promise.resolve();
  });

  readonly pause = vi.fn((): void => {
    this.paused = true;
  });

  asElement(): HTMLAudioElement {
    return this as unknown as HTMLAudioElement;
  }
}

/** Ошибка autoplay policy в том виде, в каком её бросают браузеры. */
export function notAllowedError(): Error {
  return new DOMException('play() failed because the user did not interact', 'NotAllowedError');
}
