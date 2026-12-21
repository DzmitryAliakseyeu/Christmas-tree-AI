import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AppComponent } from './app.component';
import { AudioElementFactory } from './core/services/audio-element.factory';
import { FakeAudioElement } from './core/services/fake-audio-element.spec-util';
import { TreeSceneFactory } from './features/tree/scene/tree-scene.factory';
import { provideTreeBuildSteps } from './features/tree/tree-build-steps.provider';

/** В jsdom нет WebGL — подменяем создание сцены заглушкой. */
const sceneFactoryStub = {
  create: () => ({ start: vi.fn(), stop: vi.fn(), resetProgress: vi.fn(), dispose: vi.fn() }),
};

/** jsdom не воспроизводит медиа — подменяем аудиоэлемент заглушкой. */
const audioFactoryStub = { create: () => new FakeAudioElement().asElement() };

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideTreeBuildSteps(),
        { provide: TreeSceneFactory, useValue: sceneFactoryStub },
        { provide: AudioElementFactory, useValue: audioFactoryStub },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the scene title', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Christmas Tree AI');
  });

  it('projects the greeting into the tree between the canvas and the controls', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    const tree = fixture.nativeElement.querySelector('app-tree .tree') as HTMLElement;
    const order = Array.from(tree.children).map((el) => el.tagName.toLowerCase());
    expect(order).toEqual(['canvas', 'app-greeting', 'div']);
  });
});
