import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TreeBuildStepState } from '../../core/models/tree-build-step';
import { SNOW_CONFIG, snowflakes, snowGroundReachedMs } from './snow.config';
import { SnowComponent } from './snow.component';
import { SnowStep } from './snow.step';

describe('snowflakes', () => {
  const flakes = snowflakes();

  it('is deterministic and produces the configured number of flakes within the ranges', () => {
    expect(flakes).toHaveLength(SNOW_CONFIG.flakeCount);
    expect(snowflakes()).toEqual(flakes);

    const { size, fallDuration, startDelay, drift, opacity } = SNOW_CONFIG;
    for (const f of flakes) {
      expect(f.leftPercent).toBeGreaterThanOrEqual(0);
      expect(f.leftPercent).toBeLessThanOrEqual(100);
      expect(f.sizePx).toBeGreaterThanOrEqual(size.min);
      expect(f.sizePx).toBeLessThanOrEqual(size.max);
      expect(f.durationS).toBeGreaterThanOrEqual(fallDuration.min);
      expect(f.durationS).toBeLessThanOrEqual(fallDuration.max);
      expect(f.delayS).toBeGreaterThanOrEqual(startDelay.min);
      expect(f.delayS).toBeLessThanOrEqual(startDelay.max);
      expect(f.driftPx).toBeGreaterThanOrEqual(drift.min);
      expect(f.driftPx).toBeLessThanOrEqual(drift.max);
      expect(f.opacity).toBeGreaterThanOrEqual(opacity.min);
      expect(f.opacity).toBeLessThanOrEqual(opacity.max);
    }
  });

  it('reports the moment the first flake reaches the ground', () => {
    expect(snowGroundReachedMs([{ ...flakes[0], delayS: 2, durationS: 9.5 }])).toBe(11500);
    expect(snowGroundReachedMs()).toBe(
      Math.ceil(Math.min(...flakes.map((f) => f.delayS + f.durationS)) * 1000),
    );
  });
});

describe('SnowComponent', () => {
  let fixture: ComponentFixture<SnowComponent>;
  const state = signal<TreeBuildStepState>('idle');

  beforeEach(async () => {
    state.set('idle');
    await TestBed.configureTestingModule({
      imports: [SnowComponent],
      providers: [{ provide: SnowStep, useValue: { state } }],
    }).compileComponents();
    fixture = TestBed.createComponent(SnowComponent);
    fixture.detectChanges();
  });

  const flakeElements = (): HTMLElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.snow__flake'));

  it('renders nothing while the snow step is idle', () => {
    expect(fixture.nativeElement.querySelector('.snow')).toBeNull();
  });

  it('shows the flakes with per-flake custom properties once the step starts', () => {
    state.set('playing');
    fixture.detectChanges();

    const flakes = flakeElements();
    expect(flakes).toHaveLength(SNOW_CONFIG.flakeCount);
    const first = snowflakes()[0];
    expect(flakes[0].style.getPropertyValue('--snow-left')).toBe(`${first.leftPercent}%`);
    expect(flakes[0].style.getPropertyValue('--snow-duration')).toBe(`${first.durationS}s`);
  });

  it('keeps snowing after the step is done and hides it when the step is reset', () => {
    state.set('done');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.snow')).not.toBeNull();
    state.set('idle');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.snow')).toBeNull();
  });
});
