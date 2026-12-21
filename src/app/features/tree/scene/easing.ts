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

/** Коэффициенты затухающего отскока для easeOutBounce (стандартные значения из easings.net). */
const BOUNCE_N1 = 7.5625;
const BOUNCE_D1 = 2.75;

/** Падение с затухающими отскоками — объект «приземляется» и подпрыгивает. */
export function easeOutBounce(t: number): number {
  if (t < 1 / BOUNCE_D1) {
    return BOUNCE_N1 * t * t;
  }
  if (t < 2 / BOUNCE_D1) {
    const x = t - 1.5 / BOUNCE_D1;
    return BOUNCE_N1 * x * x + 0.75;
  }
  if (t < 2.5 / BOUNCE_D1) {
    const x = t - 2.25 / BOUNCE_D1;
    return BOUNCE_N1 * x * x + 0.9375;
  }
  const x = t - 2.625 / BOUNCE_D1;
  return BOUNCE_N1 * x * x + 0.984375;
}
