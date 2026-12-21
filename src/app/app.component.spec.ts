import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppComponent } from './app.component';
import { AudioElementFactory } from './core/services/audio-element.factory';
import { FakeAudioElement } from './core/services/fake-audio-element.spec-util';
import { TreeTimelineService } from './core/services/tree-timeline.service';
import { TreeSceneFactory } from './features/tree/scene/tree-scene.factory';
import { provideTreeBuildSteps } from './features/tree/tree-build-steps.provider';

/** В jsdom нет WebGL — подменяем создание сцены заглушкой. */
const sceneFactoryStub = {
  create: () => ({ start: vi.fn(), stop: vi.fn(), resetProgress: vi.fn(), dispose: vi.fn() }),
};

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let audio: FakeAudioElement;

  beforeEach(async () => {
    audio = new FakeAudioElement();
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideTreeBuildSteps(),
        { provide: TreeSceneFactory, useValue: sceneFactoryStub },
        { provide: AudioElementFactory, useValue: { create: () => audio.asElement() } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
  });

  const query = (selector: string): HTMLElement | null =>
    fixture.nativeElement.querySelector(selector);

  it('shows only the title and a Start button before the user starts', () => {
    expect(query('h1')?.textContent).toContain('Christmas Tree AI');
    expect(query('.scene__start')?.textContent?.trim()).toBe('Start');
    expect(query('app-tree')).toBeNull();
    expect(query('app-snow')).toBeNull();
    expect(audio.play).not.toHaveBeenCalled();
    expect(TestBed.inject(TreeTimelineService).status()).toBe('idle');
  });

  it('renders the scene, starts the build and the music after Start is clicked', async () => {
    (query('.scene__start') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(query('.scene__start')).toBeNull();
    expect(query('app-tree')).not.toBeNull();
    expect(query('app-snow')).not.toBeNull();
    expect(TestBed.inject(TreeTimelineService).status()).toBe('running');
    expect(audio.play).toHaveBeenCalledOnce();
  });

  it('projects the greeting into the tree between the canvas and the controls', async () => {
    (query('.scene__start') as HTMLButtonElement).click();
    await fixture.whenStable();

    const tree = query('app-tree .tree') as HTMLElement;
    const order = Array.from(tree.children).map((el) => el.tagName.toLowerCase());
    expect(order).toEqual(['canvas', 'app-greeting', 'div']);
  });
});
