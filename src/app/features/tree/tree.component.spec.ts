import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TreeTimelineService } from '../../core/services/tree-timeline.service';
import { TRUNK_STEP_DURATION_MS } from './steps/trunk.step';
import { provideTreeBuildSteps } from './tree-build-steps.provider';
import { TreeComponent } from './tree.component';

describe('TreeComponent', () => {
  let fixture: ComponentFixture<TreeComponent>;
  let timeline: TreeTimelineService;

  const trunk = (): SVGRectElement =>
    fixture.nativeElement.querySelector('.tree__trunk') as SVGRectElement;

  beforeEach(async () => {
    vi.useFakeTimers();
    await TestBed.configureTestingModule({
      imports: [TreeComponent],
      providers: [provideTreeBuildSteps()],
    }).compileComponents();

    fixture = TestBed.createComponent(TreeComponent);
    timeline = TestBed.inject(TreeTimelineService);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts the build automatically and reflects trunk state in CSS classes', async () => {
    expect(timeline.status()).toBe('running');
    expect(trunk().classList.contains('tree__trunk--playing')).toBe(true);

    vi.advanceTimersByTime(TRUNK_STEP_DURATION_MS);
    await vi.runAllTimersAsync();
    fixture.detectChanges();

    expect(timeline.status()).toBe('completed');
    expect(trunk().classList.contains('tree__trunk--done')).toBe(true);
  });

  it('exposes step duration to CSS via --step-duration', () => {
    const svg = fixture.nativeElement.querySelector('svg') as SVGSVGElement;
    expect(svg.style.getPropertyValue('--step-duration')).toBe(`${TRUNK_STEP_DURATION_MS}ms`);
  });

  it('replay button is disabled while running and restarts the timeline once completed', async () => {
    const button = fixture.nativeElement.querySelector('.tree__replay') as HTMLButtonElement;
    expect(button.disabled).toBe(true);

    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(timeline.status()).toBe('completed');
    expect(button.disabled).toBe(false);

    button.click();
    fixture.detectChanges();

    expect(timeline.status()).toBe('running');
    expect(trunk().classList.contains('tree__trunk--playing')).toBe(true);
  });
});
