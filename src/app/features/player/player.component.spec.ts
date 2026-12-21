import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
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
  }

  it('renders nothing and starts the track automatically when autoplay is allowed', async () => {
    await setup();
    expect(fixture.nativeElement.children).toHaveLength(0);
    expect(audio.src).toBe(PLAYER_TRACK_SRC);
    expect(service.status()).toBe('playing');
  });

  it('starts on the first user gesture when autoplay is blocked, then stops listening', async () => {
    await setup(notAllowedError());
    expect(service.status()).toBe('blocked');

    audio.playRejection = null;
    document.dispatchEvent(new Event('pointerdown'));
    await fixture.whenStable();
    expect(service.status()).toBe('playing');

    document.dispatchEvent(new Event('keydown'));
    await fixture.whenStable();
    expect(audio.play).toHaveBeenCalledTimes(2);
  });

  it('does not react to gestures when autoplay succeeded', async () => {
    await setup();
    document.dispatchEvent(new Event('pointerdown'));
    await fixture.whenStable();
    expect(audio.play).toHaveBeenCalledTimes(1);
  });
});
