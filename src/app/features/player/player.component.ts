import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AudioService } from '../../core/services/audio.service';
import { PLAYER_TRACK_SRC } from './player.config';

/** Жесты пользователя, после которых браузер разрешает воспроизведение. */
const USER_GESTURE_EVENTS = ['pointerdown', 'keydown'] as const;

/**
 * Фоновая музыка без видимых элементов управления.
 * При старте пробует автовоспроизведение; если браузер его заблокировал,
 * музыка включится по первому клику/тапу/нажатию клавиши на странице.
 */
@Component({
  selector: 'app-player',
  template: '',
  styles: ':host { display: none; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayerComponent implements OnInit {
  private readonly audio = inject(AudioService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.audio.load(PLAYER_TRACK_SRC);
    void this.audio.play().then(() => {
      if (this.audio.status() === 'blocked') {
        this.playOnFirstGesture();
      }
    });
  }

  private playOnFirstGesture(): void {
    const unsubscribe = (): void => {
      for (const event of USER_GESTURE_EVENTS) {
        this.document.removeEventListener(event, resume);
      }
    };
    const resume = (): void => {
      unsubscribe();
      if (this.audio.status() === 'blocked') {
        void this.audio.play();
      }
    };

    for (const event of USER_GESTURE_EVENTS) {
      this.document.addEventListener(event, resume);
    }
    this.destroyRef.onDestroy(unsubscribe);
  }
}
