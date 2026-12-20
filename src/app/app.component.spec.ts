import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { TreeSceneFactory } from './features/tree/scene/tree-scene.factory';
import { provideTreeBuildSteps } from './features/tree/tree-build-steps.provider';

/** В jsdom нет WebGL — подменяем создание сцены заглушкой. */
const sceneFactoryStub = {
  create: () => ({ start() {}, stop() {}, resetProgress() {}, dispose() {} }),
};

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideTreeBuildSteps(),
        { provide: TreeSceneFactory, useValue: sceneFactoryStub },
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
});
