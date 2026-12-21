import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AudioElementFactory } from '../../core/services/audio-element.factory';
import { AudioService } from '../../core/services/audio.service';
import {
  FakeAudioElement,
  notAllowedError,
} from '../../core/services/fake-audio-element.spec-util';
import { PlayerComponent } from './player.component';
import { PLAYER_TRACK_SRC } from './player.config';

describe('PlayerComponent', () => {
  let audio: FakeAudioElement;
  let fixture: ComponentFixture<PlayerComponent>;
  let service: AudioService;

  async function setup(playRejection: Error | null = null): Promise<void> {
    audio = new FakeAudioElement();
    audio.playRejection = playRejection;
    await TestBed.configureTestingModule({
      imports: [PlayerComponent],
      providers: [{ provide: AudioElementFactory, useValue: { create: () => audio.asElement() } }],
    }).compileComponents();

    fixture = TestBed.createComponent(PlayerComponent);
    service = TestBed.inject(AudioService);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const toggleButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('.player__toggle');
  const hint = (): string =>
    fixture.nativeElement.querySelector('.player__hint').textContent.trim();

  describe('when autoplay is allowed', () => {
    beforeEach(() => setup());

    it('loads the track and starts playing automatically', () => {
      expect(audio.src).toBe(PLAYER_TRACK_SRC);
      expect(service.status()).toBe('playing');
      expect(toggleButton().getAttribute('aria-pressed')).toBe('true');
      expect(hint()).toBe('');
    });

    it('toggles playback from the button', async () => {
      toggleButton().click();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(service.status()).toBe('paused');
      expect(toggleButton().getAttribute('aria-pressed')).toBe('false');
    });

    it('forwards slider input to the service volume', () => {
      const slider = fixture.nativeElement.querySelector('.player__slider') as HTMLInputElement;
      slider.value = '0.25';
      slider.dispatchEvent(new Event('input'));
      expect(service.volume()).toBe(0.25);
      expect(audio.volume).toBe(0.25);
    });
  });

  describe('when autoplay is blocked', () => {
    beforeEach(() => setup(notAllowedError()));

    it('shows a hint and starts on the first user gesture', async () => {
      expect(service.status()).toBe('blocked');
      expect(hint()).toBe('Нажмите, чтобы включить музыку');

      audio.playRejection = null;
      document.dispatchEvent(new Event('pointerdown'));
      await fixture.whenStable();
      fixture.detectChanges();

      expect(service.status()).toBe('playing');
      expect(hint()).toBe('');
    });
  });
});
