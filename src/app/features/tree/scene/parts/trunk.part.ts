import { CylinderGeometry, Mesh, MeshStandardMaterial } from 'three';
import { TrunkStep } from '../../steps/trunk.step';
import { TRUNK_GEOMETRY } from '../../tree-geometry';
import { easeOutCubic } from '../easing';
import { TREE_PALETTE } from '../tree-scene.config';
import { TreePart } from '../tree-part';

/** Ствол: цилиндр, вырастающий из основания вверх. */
export class TrunkPart extends TreePart {
  readonly object: Mesh<CylinderGeometry, MeshStandardMaterial>;

  constructor(readonly step: TrunkStep) {
    super();

    const { radiusTop, radiusBottom, height, radialSegments } = TRUNK_GEOMETRY;
    const geometry = new CylinderGeometry(radiusTop, radiusBottom, height, radialSegments);
    geometry.translate(0, height / 2, 0);

    this.object = new Mesh(
      geometry,
      new MeshStandardMaterial({ color: TREE_PALETTE.trunk, roughness: 0.9 }),
    );
    this.update(0, 0);
  }

  update(elapsedMs: number, _nowMs: number): void {
    const progress = easeOutCubic(Math.min(elapsedMs / this.step.durationMs, 1));
    this.object.visible = progress > 0;
    this.object.scale.y = Math.max(progress, Number.EPSILON);
  }

  dispose(): void {
    this.object.geometry.dispose();
    this.object.material.dispose();
  }
}
