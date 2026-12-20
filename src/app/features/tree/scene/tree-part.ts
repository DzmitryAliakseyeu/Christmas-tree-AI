import { Object3D } from 'three';
import { TreeBuildStep } from '../../../core/models/tree-build-step';

/**
 * 3D-представление этапа сборки ёлки.
 *
 * Этап (`TreeBuildStep`) отвечает только за состояние и время; как это выглядит —
 * решает часть. Каждый этап (ствол, ветви, гирлянда, …) имеет свою реализацию,
 * которая строит Three.js-объекты в конструкторе и анимирует их по прошедшему
 * времени. Части создаёт `TreeComponent`, а `TreeScene` вызывает `update()`
 * на каждом кадре и `dispose()` при уничтожении сцены.
 */
export abstract class TreePart {
  /** Этап, визуал которого реализует часть. */
  abstract readonly step: TreeBuildStep;

  /** Корневой объект части; добавляется в группу ёлки один раз при создании сцены. */
  abstract readonly object: Object3D;

  /**
   * Приводит визуал в соответствие текущему моменту.
   * @param elapsedMs время с начала этапа: 0 в `idle`, `durationMs` в `done`
   * @param nowMs абсолютное время кадра — для непрерывных эффектов после завершения
   */
  abstract update(elapsedMs: number, nowMs: number): void;

  /** Освобождает геометрии и материалы, созданные частью. */
  abstract dispose(): void;
}
