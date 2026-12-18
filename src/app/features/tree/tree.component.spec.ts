import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TreeTimelineService } from '../../core/services/tree-timeline.service';
import { BRANCH_TIER_COUNT, BRANCH_TIER_DURATION_MS, BranchesStep } from './steps/branches.step';
import { TRUNK_STEP_DURATION_MS } from './steps/trunk.step';
import { provideTreeBuildSteps } from './tree-build-steps.provider';
import { TreeComponent } from './tree.component';

describe('TreeComponent', () => {
  let fixture: ComponentFixture<TreeComponent>;
  let timeline: TreeTimelineService;

  const trunk = (): SVGRectElement =>
    fixture.nativeElement.querySelector('.tree__trunk') as SVGRectElement;
  const branches = (): SVGGElement =>
    fixture.nativeElement.querySelector('.tree__branches') as SVGGElement;
  const tiers = (): SVGPolygonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.tree__tier'));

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

  it('plays trunk then branches and reflects step states in CSS classes', async () => {
    expect(timeline.status()).toBe('running');
    expect(trunk().classList.contains('tree__trunk--playing')).toBe(true);
    expect(branches().classList.contains('tree__branches--idle')).toBe(true);

    await vi.advanceTimersByTimeAsync(TRUNK_STEP_DURATION_MS);
    fixture.detectChanges();
    expect(trunk().classList.contains('tree__trunk--done')).toBe(true);
    expect(branches().classList.contains('tree__branches--playing')).toBe(true);

    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(timeline.status()).toBe('completed');
    expect(branches().classList.contains('tree__branches--done')).toBe(true);
  });

  it('exposes step timings to CSS via custom properties', () => {
    const step = TestBed.inject(BranchesStep);

    expect(trunk().style.getPropertyValue('--step-duration')).toBe(`${TRUNK_STEP_DURATION_MS}ms`);

    const rendered = tiers();
    expect(rendered).toHaveLength(BRANCH_TIER_COUNT);
    rendered.forEach((tier, index) => {
      expect(tier.style.getPropertyValue('--step-duration')).toBe(`${BRANCH_TIER_DURATION_MS}ms`);
      expect(tier.style.getPropertyValue('--step-delay')).toBe(`${step.tierDelayMs(index)}ms`);
    });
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
