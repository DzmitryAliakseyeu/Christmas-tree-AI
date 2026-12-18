import {
  AmbientLight,
  DirectionalLight,
  Group,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { StepProgressTracker } from './step-progress-tracker';
import { TreePart } from './tree-part';
import { TREE_SCENE_CONFIG } from './tree-scene.config';

/**
 * Three.js-сцена ёлки: рендерер, камера, свет, автовращение и цикл кадров.
 *
 * Создаётся `TreeSceneFactory` для конкретного `<canvas>`, получает части
 * (`TreePart`) и на каждом кадре передаёт им прошедшее время их этапа,
 * вычисленное `StepProgressTracker`. Самостоятельно следит за размером канваса.
 */
export class TreeScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly tree = new Group();
  private readonly trackers: readonly StepProgressTracker[];
  private readonly resizeObserver: ResizeObserver;

  private frameId: number | null = null;
  private lastFrameMs: number | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly parts: readonly TreePart[],
  ) {
    const { camera, lights, maxPixelRatio } = TREE_SCENE_CONFIG;

    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio));

    this.camera = new PerspectiveCamera(camera.fov, 1, camera.near, camera.far);
    this.camera.position.set(camera.position.x, camera.position.y, camera.position.z);
    this.camera.lookAt(camera.lookAt.x, camera.lookAt.y, camera.lookAt.z);

    this.scene.add(new AmbientLight(lights.ambient.color, lights.ambient.intensity));
    this.scene.add(this.directionalLight(lights.key));
    this.scene.add(this.directionalLight(lights.rim));

    for (const part of parts) {
      this.tree.add(part.object);
    }
    this.scene.add(this.tree);
    this.trackers = parts.map((part) => new StepProgressTracker(part.step));

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
  }

  /** Запускает цикл кадров. Повторный вызов игнорируется. */
  start(): void {
    if (this.frameId !== null) {
      return;
    }
    this.lastFrameMs = null;
    this.frameId = requestAnimationFrame(this.frame);
  }

  /** Останавливает цикл кадров, сохраняя сцену. */
  stop(): void {
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  /** Сбрасывает отсчёт времени этапов (при перезапуске таймлайна). */
  resetProgress(): void {
    for (const tracker of this.trackers) {
      tracker.reset();
    }
  }

  /** Останавливает цикл и освобождает ресурсы GPU. */
  dispose(): void {
    this.stop();
    this.resizeObserver.disconnect();
    for (const part of this.parts) {
      part.dispose();
    }
    this.renderer.dispose();
  }

  private readonly frame = (nowMs: number): void => {
    const deltaMs = this.lastFrameMs === null ? 0 : nowMs - this.lastFrameMs;
    this.lastFrameMs = nowMs;

    this.tree.rotation.y += (deltaMs / TREE_SCENE_CONFIG.rotationPeriodMs) * Math.PI * 2;
    this.parts.forEach((part, index) => {
      part.update(this.trackers[index].elapsedMs(nowMs), nowMs);
    });

    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(this.frame);
  };

  private resize(): void {
    const { clientWidth, clientHeight } = this.canvas;
    if (clientWidth === 0 || clientHeight === 0) {
      return;
    }
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
  }

  private directionalLight(config: {
    readonly color: number;
    readonly intensity: number;
    readonly position: { readonly x: number; readonly y: number; readonly z: number };
  }): DirectionalLight {
    const light = new DirectionalLight(config.color, config.intensity);
    light.position.set(config.position.x, config.position.y, config.position.z);
    return light;
  }
}
