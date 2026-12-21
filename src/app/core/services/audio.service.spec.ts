import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { AudioElementFactory } from './audio-element.factory';
import { AUDIO_DEFAULT_VOLUME, AudioService } from './audio.service';
import { FakeAudioElement, notAllowedError } from './fake-audio-element.spec-util';

describe('AudioService', () => {
  let audio: FakeAudioElement;
  let service: AudioService;

  beforeEach(() => {
    audio = new FakeAudioElement();
    TestBed.configureTestingModule({
      providers: [{ provide: AudioElementFactory, useValue: { create: () => audio.asElement() } }],
    });
    service = TestBed.inject(AudioService);
  });

  it('configures the element for looping background music', () => {
    expect(audio.loop).toBe(true);
    expect(audio.volume).toBe(AUDIO_DEFAULT_VOLUME);
    expect(service.status()).toBe('idle');
  });

  it('loads a track without starting playback', () => {
    service.load('/audio/track.mp3');
    expect(audio.src).toBe('/audio/track.mp3');
    expect(audio.load).toHaveBeenCalledOnce();
    expect(audio.play).not.toHaveBeenCalled();
  });

  it('plays, pauses and toggles', async () => {
    await service.play();
    expect(service.status()).toBe('playing');
    expect(service.isPlaying()).toBe(true);

    service.pause();
    expect(service.status()).toBe('paused');

    await service.toggle();
    expect(service.status()).toBe('playing');
    await service.toggle();
    expect(service.status()).toBe('paused');
  });

  it('reports blocked autoplay and recovers on the next play()', async () => {
    audio.playRejection = notAllowedError();
    await service.play();
    expect(service.status()).toBe('blocked');

    audio.playRejection = null;
    await service.play();
    expect(service.status()).toBe('playing');
  });

  it('reports other playback failures as error', async () => {
    audio.playRejection = new Error('decode failed');
    await service.play();
    expect(service.status()).toBe('error');
  });

  it('follows external pause/playing events from the element', async () => {
    await service.play();
    audio.dispatchEvent(new Event('pause'));
    expect(service.status()).toBe('paused');

    audio.dispatchEvent(new Event('playing'));
    expect(service.status()).toBe('playing');
  });

  it('clamps the volume to [0, 1] and applies it to the element', () => {
    service.setVolume(1.7);
    expect(service.volume()).toBe(1);
    service.setVolume(-0.2);
    expect(service.volume()).toBe(0);
    service.setVolume(0.3);
    expect(audio.volume).toBe(0.3);
  });
});
