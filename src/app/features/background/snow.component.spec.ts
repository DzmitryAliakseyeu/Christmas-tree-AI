import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { TreeTimelineService, TreeTimelineStatus } from '../../core/services/tree-timeline.service';
import { SNOW_CONFIG, snowflakes } from './snow.config';
import { SnowComponent } from './snow.component';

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
});

describe('SnowComponent', () => {
  let fixture: ComponentFixture<SnowComponent>;
  const status = signal<TreeTimelineStatus>('idle');

  beforeEach(async () => {
    status.set('idle');
    await TestBed.configureTestingModule({
      imports: [SnowComponent],
      providers: [{ provide: TreeTimelineService, useValue: { status } }],
    }).compileComponents();
    fixture = TestBed.createComponent(SnowComponent);
    fixture.detectChanges();
  });

  const flakeElements = (): HTMLElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.snow__flake'));

  it('renders nothing until the tree is complete', () => {
    expect(fixture.nativeElement.querySelector('.snow')).toBeNull();

    status.set('running');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.snow')).toBeNull();
  });

  it('shows the flakes with per-flake custom properties once the tree is complete', () => {
    status.set('completed');
    fixture.detectChanges();

    const flakes = flakeElements();
    expect(flakes).toHaveLength(SNOW_CONFIG.flakeCount);
    const first = snowflakes()[0];
    expect(flakes[0].style.getPropertyValue('--snow-left')).toBe(`${first.leftPercent}%`);
    expect(flakes[0].style.getPropertyValue('--snow-duration')).toBe(`${first.durationS}s`);
  });

  it('hides the snow again when the timeline restarts', () => {
    status.set('completed');
    fixture.detectChanges();
    status.set('running');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.snow')).toBeNull();
  });
});
