import { ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PointLight, Shape } from 'three';
import { StarStep } from '../../steps/star.step';
import { STAR_GEOMETRY, starOutlinePoints } from '../../tree-geometry';
import { clamp01, easeOutBack, easeOutCubic } from '../easing';
import { STAR_GLOW, TREE_PALETTE } from '../tree-scene.config';
import { TreePart } from '../tree-part';

/** Звезда: вырастает на верхушке, докручиваясь на место, затем пульсирует и светит. */
export class StarPart extends TreePart {
  readonly object = new Group();

  private readonly star: Mesh<ExtrudeGeometry, MeshStandardMaterial>;
  private readonly light: PointLight;

  constructor(readonly step: StarStep) {
    super();

    const { depth, bevel, y } = STAR_GEOMETRY;
    const geometry = new ExtrudeGeometry(new Shape(starOutlinePoints()), {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
    });
    geometry.center();

    this.star = new Mesh(
      geometry,
      new MeshStandardMaterial({
        color: TREE_PALETTE.star,
        emissive: TREE_PALETTE.star,
        emissiveIntensity: 0,
        metalness: STAR_GLOW.metalness,
        roughness: STAR_GLOW.roughness,
      }),
    );

    const { distance, decay } = STAR_GLOW.light;
    this.light = new PointLight(TREE_PALETTE.star, 0, distance, decay);

    this.object.add(this.star, this.light);
    this.object.position.y = y;
    this.update(0, 0);
  }

  update(elapsedMs: number, nowMs: number): void {
    const t = clamp01(elapsedMs / this.step.durationMs);
    const glow = this.step.state() === 'done' ? this.pulse(nowMs) : t;

    this.object.visible = t > 0;
    this.object.scale.setScalar(t === 0 ? Number.EPSILON : easeOutBack(t));
    this.star.rotation.y = (1 - easeOutCubic(t)) * STAR_GLOW.spinTurns * Math.PI * 2;
    this.star.material.emissiveIntensity = glow * STAR_GLOW.intensity;
    this.light.intensity = glow * STAR_GLOW.light.intensity;
  }

  dispose(): void {
    this.star.geometry.dispose();
    this.star.material.dispose();
    this.light.dispose();
  }

  /** Синусоидальная пульсация в диапазоне [pulseMin, 1]. */
  private pulse(nowMs: number): number {
    const wave = 0.5 + 0.5 * Math.sin((nowMs / this.step.pulsePeriodMs) * Math.PI * 2);
    return STAR_GLOW.pulseMin + (1 - STAR_GLOW.pulseMin) * wave;
  }
}
