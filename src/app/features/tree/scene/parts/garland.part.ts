import { Group, Mesh, MeshStandardMaterial, SphereGeometry } from 'three';
import { GarlandStep } from '../../steps/garland.step';
import { GARLAND_GEOMETRY, garlandBulbPositions } from '../../tree-geometry';
import { delayedProgress, easeOutBack } from '../easing';
import { GARLAND_GLOW, TREE_PALETTE } from '../tree-scene.config';
import { TreePart } from '../tree-part';

const BULB_SEGMENTS = 16;

/** Гирлянда: светящиеся сферы по спирали, зажигаются по очереди, затем мерцают. */
export class GarlandPart extends TreePart {
  readonly object = new Group();

  private readonly geometry = new SphereGeometry(
    GARLAND_GEOMETRY.bulbRadius,
    BULB_SEGMENTS,
    BULB_SEGMENTS,
  );
  private readonly bulbs: Mesh<SphereGeometry, MeshStandardMaterial>[];

  constructor(readonly step: GarlandStep) {
    super();

    const colors = TREE_PALETTE.garland;
    this.bulbs = garlandBulbPositions().map((position, index) => {
      const color = colors[index % colors.length];
      const material = new MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0,
        roughness: 0.3,
      });
      const bulb = new Mesh(this.geometry, material);
      bulb.position.copy(position);
      this.object.add(bulb);
      return bulb;
    });
    this.update(0, 0);
  }

  update(elapsedMs: number, nowMs: number): void {
    const total = this.bulbs.length;
    const twinkling = this.step.state() === 'done';

    this.bulbs.forEach((bulb, index) => {
      const delayMs = this.step.bulbDelayMs(index, total);
      const t = delayedProgress(elapsedMs, delayMs, this.step.bulbDurationMs);

      bulb.visible = t > 0;
      bulb.scale.setScalar(t === 0 ? Number.EPSILON : easeOutBack(t));
      bulb.material.emissiveIntensity = twinkling
        ? this.twinkleIntensity(nowMs, delayMs)
        : t * GARLAND_GLOW.intensity;
    });
  }

  dispose(): void {
    this.geometry.dispose();
    this.bulbs.forEach((bulb) => bulb.material.dispose());
  }

  /** Синусоидальное мерцание; фаза лампочки сдвинута на её задержку зажигания. */
  private twinkleIntensity(nowMs: number, phaseMs: number): number {
    const phase = ((nowMs + phaseMs) / this.step.twinklePeriodMs) * Math.PI * 2;
    const wave = 0.5 + 0.5 * Math.sin(phase);
    const { intensity, twinkleMin } = GARLAND_GLOW;
    return intensity * (twinkleMin + (1 - twinkleMin) * wave);
  }
}
