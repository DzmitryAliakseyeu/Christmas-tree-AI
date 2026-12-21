import { randomBetween, seededRandom } from '../../shared/seeded-random';

/** Параметры снегопада: все диапазоны — в CSS-единицах, которые уходят в custom properties. */
export const SNOW_CONFIG = {
  flakeCount: 90,
  /** Диаметр снежинки, px. */
  size: { min: 2, max: 6 },
  /** Время падения через весь экран, с. */
  fallDuration: { min: 9, max: 18 },
  /** Разброс старта, с — чтобы снег начинался постепенно, а не стеной. */
  startDelay: { min: 0, max: 10 },
  /** Горизонтальный снос на середине пути, px. */
  drift: { min: -50, max: 50 },
  opacity: { min: 0.45, max: 1 },
  /** Зерно генератора — раскладка одинакова при каждом запуске. */
  seed: 1225,
} as const;

/** Значения CSS custom properties одной снежинки. */
export interface Snowflake {
  readonly leftPercent: number;
  readonly sizePx: number;
  readonly durationS: number;
  readonly delayS: number;
  readonly driftPx: number;
  readonly opacity: number;
}

/** Детерминированный набор снежинок по `SNOW_CONFIG`. */
export function snowflakes(): Snowflake[] {
  const { flakeCount, size, fallDuration, startDelay, drift, opacity, seed } = SNOW_CONFIG;
  const random = seededRandom(seed);

  return Array.from({ length: flakeCount }, () => ({
    leftPercent: randomBetween(random, 0, 100),
    sizePx: randomBetween(random, size.min, size.max),
    durationS: randomBetween(random, fallDuration.min, fallDuration.max),
    delayS: randomBetween(random, startDelay.min, startDelay.max),
    driftPx: randomBetween(random, drift.min, drift.max),
    opacity: randomBetween(random, opacity.min, opacity.max),
  }));
}

/**
 * Через сколько миллисекунд после начала снегопада первая снежинка достигает
 * нижней границы экрана: минимум по всем снежинкам из (задержка + время падения).
 */
export function snowGroundReachedMs(flakes: readonly Snowflake[] = snowflakes()): number {
  const seconds = Math.min(...flakes.map((flake) => flake.delayS + flake.durationS));
  return Math.ceil(seconds * 1000);
}
