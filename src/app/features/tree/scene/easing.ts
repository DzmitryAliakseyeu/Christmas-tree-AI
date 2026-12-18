/** Ограничивает значение отрезком [0, 1]. */
export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/**
 * Нормализованный прогресс элемента, стартующего с задержкой внутри этапа.
 * @param elapsedMs время с начала этапа
 * @param delayMs задержка старта элемента
 * @param durationMs длительность анимации элемента
 */
export function delayedProgress(elapsedMs: number, delayMs: number, durationMs: number): number {
  return clamp01((elapsedMs - delayMs) / durationMs);
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** Величина «перелёта» для easeOutBack (стандартное значение из easings.net). */
const BACK_OVERSHOOT = 1.70158;

/** Появление с лёгким перелётом — аналог «pop-up». */
export function easeOutBack(t: number): number {
  const c3 = BACK_OVERSHOOT + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + BACK_OVERSHOOT * Math.pow(t - 1, 2);
}
