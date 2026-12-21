import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AudioService } from '../../core/services/audio.service';
import { PLAYER_TRACK_SRC, PLAYER_VOLUME_STEP } from './player.config';

/** Жест пользователя, после которого браузер разрешает воспроизведение. */
const USER_GESTURE_EVENT = 'pointerdown';

/**
 * Управление фоновой музыкой: play/pause и громкость.
 * При старте пробует автовоспроизведение; если браузер его заблокировал,
 * музыка включится по первому клику/тапу на странице или по кнопке.
 */
@Component({
  selector: 'app-player',
  imports: [],
  templateUrl: './player.component.html',
  styleUrl: './player.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayerComponent implements OnInit {
  protected readonly audio = inject(AudioService);
  protected readonly volumeStep = PLAYER_VOLUME_STEP;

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

  protected toggle(): void {
    void this.audio.toggle();
  }

  protected onVolumeInput(event: Event): void {
    this.audio.setVolume(Number((event.target as HTMLInputElement).value));
  }

  private playOnFirstGesture(): void {
    const resume = (): void => {
      if (this.audio.status() === 'blocked') {
        void this.audio.play();
      }
    };
    this.document.addEventListener(USER_GESTURE_EVENT, resume, { once: true });
    this.destroyRef.onDestroy(() => this.document.removeEventListener(USER_GESTURE_EVENT, resume));
  }
}
