import { Injectable } from '@angular/core';
import { TreePart } from './tree-part';
import { TreeScene } from './tree-scene';

/**
 * Создаёт `TreeScene` для канваса. Выделена в сервис, чтобы компонент
 * можно было тестировать без WebGL-контекста, подменив фабрику.
 */
@Injectable({ providedIn: 'root' })
export class TreeSceneFactory {
  /** Создаёт сцену на `canvas` с указанными частями ёлки. */
  create(canvas: HTMLCanvasElement, parts: readonly TreePart[]): TreeScene {
    return new TreeScene(canvas, parts);
  }
}
