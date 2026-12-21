import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

/**
 * Создаёт `HTMLAudioElement` для `AudioService`.
 * Вынесено в отдельный класс, чтобы в unit-тестах (jsdom не воспроизводит медиа)
 * подменять элемент заглушкой.
 */
@Injectable({ providedIn: 'root' })
export class AudioElementFactory {
  private readonly document = inject(DOCUMENT);

  create(): HTMLAudioElement {
    return this.document.createElement('audio');
  }
}
