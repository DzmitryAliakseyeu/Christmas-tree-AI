import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { AudioElementFactory } from './audio-element.factory';

/**
 * Состояние плеера.
 * `blocked` — браузер отклонил воспроизведение без жеста пользователя (autoplay policy);
 * повторный `play()` после клика/тапа снимает блокировку.
 */
export type AudioStatus = 'idle' | 'playing' | 'paused' | 'blocked' | 'error';

export const AUDIO_DEFAULT_VOLUME = 0.5;

/** Имя DOMException, которым браузеры сообщают о запрете автовоспроизведения. */
const NOT_ALLOWED_ERROR = 'NotAllowedError';

/**
 * Единственная точка работы со звуком: загрузка трека, play/pause, громкость,
 * обработка запрета автовоспроизведения. Компоненты не трогают `HTMLAudioElement`
 * напрямую — только читают сигналы и вызывают методы сервиса.
 */
@Injectable({ providedIn: 'root' })
export class AudioService {
  private readonly audio = inject(AudioElementFactory).create();
  private readonly statusSignal = signal<AudioStatus>('idle');
  private readonly volumeSignal = signal(AUDIO_DEFAULT_VOLUME);

  /** Текущее состояние плеера. */
  readonly status = this.statusSignal.asReadonly();

  /** Громкость в диапазоне [0, 1]. */
  readonly volume = this.volumeSignal.asReadonly();

  readonly isPlaying = computed(() => this.status() === 'playing');

  constructor() {
    this.audio.loop = true;
    this.audio.preload = 'auto';
    this.audio.volume = AUDIO_DEFAULT_VOLUME;

    // Внешние изменения (медиаклавиши, системная пауза) приходят событиями элемента.
    this.audio.addEventListener('playing', () => this.statusSignal.set('playing'));
    this.audio.addEventListener('pause', () => {
      if (this.statusSignal() === 'playing') {
        this.statusSignal.set('paused');
      }
    });
    this.audio.addEventListener('error', () => this.statusSignal.set('error'));

    inject(DestroyRef).onDestroy(() => {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
    });
  }

  /** Назначает трек. Воспроизведение не начинается — для этого нужен `play()`. */
  load(src: string): void {
    this.audio.src = src;
    this.audio.load();
    this.statusSignal.set('idle');
  }

  /**
   * Запускает воспроизведение. Разрешается после ответа браузера;
   * при запрете автовоспроизведения переводит статус в `blocked`, при прочих ошибках — в `error`.
   */
  async play(): Promise<void> {
    try {
      await this.audio.play();
      this.statusSignal.set('playing');
    } catch (reason: unknown) {
      this.statusSignal.set(isNotAllowed(reason) ? 'blocked' : 'error');
    }
  }

  /** Ставит воспроизведение на паузу. */
  pause(): void {
    this.audio.pause();
    this.statusSignal.set('paused');
  }

  /** Переключает play/pause. */
  toggle(): Promise<void> {
    if (this.isPlaying()) {
      this.pause();
      return Promise.resolve();
    }
    return this.play();
  }

  /** Задаёт громкость; значение ограничивается отрезком [0, 1]. */
  setVolume(value: number): void {
    const volume = Math.min(1, Math.max(0, value));
    this.audio.volume = volume;
    this.volumeSignal.set(volume);
  }
}

function isNotAllowed(reason: unknown): boolean {
  return (
    typeof reason === 'object' &&
    reason !== null &&
    'name' in reason &&
    reason.name === NOT_ALLOWED_ERROR
  );
}
