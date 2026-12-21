import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TreeTimelineService } from '../../core/services/tree-timeline.service';
import { TreePart } from './scene/tree-part';
import { TreeScene } from './scene/tree-scene';
import { TreeSceneFactory } from './scene/tree-scene.factory';
import { provideTreeBuildSteps } from './tree-build-steps.provider';
import { TreeComponent } from './tree.component';

class FakeScene {
  start = vi.fn();
  stop = vi.fn();
  resetProgress = vi.fn();
  dispose = vi.fn();
}

class FakeSceneFactory {
  scene = new FakeScene();
  canvas: HTMLCanvasElement | null = null;
  parts: readonly TreePart[] = [];

  create(canvas: HTMLCanvasElement, parts: readonly TreePart[]): TreeScene {
    this.canvas = canvas;
    this.parts = parts;
    return this.scene as unknown as TreeScene;
  }
}

describe('TreeComponent', () => {
  let fixture: ComponentFixture<TreeComponent>;
  let timeline: TreeTimelineService;
  let factory: FakeSceneFactory;

  beforeEach(async () => {
    vi.useFakeTimers();
    factory = new FakeSceneFactory();

    await TestBed.configureTestingModule({
      imports: [TreeComponent],
      providers: [provideTreeBuildSteps(), { provide: TreeSceneFactory, useValue: factory }],
    }).compileComponents();

    fixture = TestBed.createComponent(TreeComponent);
    timeline = TestBed.inject(TreeTimelineService);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('creates the 3D scene on the canvas with the 3D parts in step order and starts it', () => {
    const canvas = fixture.nativeElement.querySelector('canvas.tree__canvas');
    expect(factory.canvas).toBe(canvas);
    expect(factory.parts.map((p) => p.step.id)).toEqual([
      'trunk',
      'branches',
      'garland',
      'ornaments',
      'star',
      'gifts',
    ]);
    expect(factory.scene.start).toHaveBeenCalledOnce();
  });

  it('starts the build timeline automatically and completes it', async () => {
    expect(timeline.status()).toBe('running');
    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(timeline.status()).toBe('completed');
    expect(fixture.nativeElement.querySelector('.tree__status').textContent.trim()).toBe('Готово!');
  });

  it('replay resets scene progress and restarts the timeline; disabled while running', async () => {
    const button = fixture.nativeElement.querySelector('.tree__replay') as HTMLButtonElement;
    expect(button.disabled).toBe(true);

    await vi.runAllTimersAsync();
    fixture.detectChanges();
    expect(button.disabled).toBe(false);

    button.click();
    fixture.detectChanges();
    expect(factory.scene.resetProgress).toHaveBeenCalledOnce();
    expect(timeline.status()).toBe('running');
  });

  it('disposes the scene on destroy', () => {
    fixture.destroy();
    expect(factory.scene.dispose).toHaveBeenCalledOnce();
  });
});
