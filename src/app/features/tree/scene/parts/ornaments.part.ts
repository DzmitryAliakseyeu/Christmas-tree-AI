import {
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { OrnamentsStep } from '../../steps/ornaments.step';
import { ORNAMENT_GEOMETRY, ornamentPositions } from '../../tree-geometry';
import { delayedProgress, easeOutBounce, easeOutCubic } from '../easing';
import { ORNAMENT_MATERIAL, TREE_PALETTE } from '../tree-scene.config';
import { TreePart } from '../tree-part';

const BALL_SEGMENTS = 24;
const CAP_SEGMENTS = 12;

interface Ornament {
  readonly group: Group;
  readonly ball: Mesh<SphereGeometry, MeshStandardMaterial>;
  readonly restPosition: Vector3;
}

/** Игрушки: глянцевые шары с колпачками падают на ветви и подпрыгивают. */
export class OrnamentsPart extends TreePart {
  readonly object = new Group();

  private readonly ballGeometry = new SphereGeometry(
    ORNAMENT_GEOMETRY.radius,
    BALL_SEGMENTS,
    BALL_SEGMENTS,
  );
  private readonly capGeometry = new CylinderGeometry(
    ORNAMENT_GEOMETRY.cap.radius,
    ORNAMENT_GEOMETRY.cap.radius,
    ORNAMENT_GEOMETRY.cap.height,
    CAP_SEGMENTS,
  );
  private readonly capMaterial = new MeshStandardMaterial({
    color: TREE_PALETTE.ornamentCap,
    metalness: ORNAMENT_MATERIAL.metalness,
    roughness: ORNAMENT_MATERIAL.roughness,
  });
  private readonly ornaments: readonly Ornament[];

  constructor(readonly step: OrnamentsStep) {
    super();

    const colors = TREE_PALETTE.ornaments;
    this.ornaments = ornamentPositions().map((restPosition, index) => {
      const color = colors[index % colors.length];
      const ball = new Mesh(
        this.ballGeometry,
        new MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: ORNAMENT_MATERIAL.emissiveIntensity,
          metalness: ORNAMENT_MATERIAL.metalness,
          roughness: ORNAMENT_MATERIAL.roughness,
        }),
      );
      const cap = new Mesh(this.capGeometry, this.capMaterial);
      cap.position.y = ORNAMENT_GEOMETRY.radius + ORNAMENT_GEOMETRY.cap.height / 2;

      const group = new Group();
      group.add(ball, cap);
      group.position.copy(restPosition);
      this.object.add(group);
      return { group, ball, restPosition };
    });
    this.update(0);
  }

  update(elapsedMs: number): void {
    const total = this.ornaments.length;

    this.ornaments.forEach(({ group, restPosition }, index) => {
      const t = delayedProgress(
        elapsedMs,
        this.step.dropDelayMs(index, total),
        this.step.dropDurationMs,
      );

      group.visible = t > 0;
      group.scale.setScalar(t === 0 ? Number.EPSILON : easeOutCubic(t));
      group.position.y = restPosition.y + ORNAMENT_GEOMETRY.dropHeight * (1 - easeOutBounce(t));
    });
  }

  dispose(): void {
    this.ballGeometry.dispose();
    this.capGeometry.dispose();
    this.capMaterial.dispose();
    this.ornaments.forEach(({ ball }) => ball.material.dispose());
  }
}
