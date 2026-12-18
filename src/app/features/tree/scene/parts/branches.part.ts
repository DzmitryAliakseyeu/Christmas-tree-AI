import { ConeGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { BranchesStep } from '../../steps/branches.step';
import { BRANCH_TIERS, TIER_RADIAL_SEGMENTS } from '../../tree-geometry';
import { delayedProgress, easeOutBack } from '../easing';
import { TREE_PALETTE } from '../tree-scene.config';
import { TreePart } from '../tree-part';

/** Ярусы ветвей: конусы, появляющиеся каскадом снизу вверх. */
export class BranchesPart extends TreePart {
  readonly object = new Group();

  private readonly tiers: Mesh<ConeGeometry, MeshStandardMaterial>[];
  private readonly material = new MeshStandardMaterial({
    color: TREE_PALETTE.needles,
    roughness: 0.85,
  });

  constructor(readonly step: BranchesStep) {
    super();

    this.tiers = BRANCH_TIERS.map((tier) => {
      const geometry = new ConeGeometry(tier.radius, tier.height, TIER_RADIAL_SEGMENTS);
      geometry.translate(0, tier.height / 2, 0);

      const mesh = new Mesh(geometry, this.material);
      mesh.position.y = tier.baseY;
      this.object.add(mesh);
      return mesh;
    });
    this.update(0, 0);
  }

  update(elapsedMs: number, _nowMs: number): void {
    this.tiers.forEach((tier, index) => {
      const t = delayedProgress(elapsedMs, this.step.tierDelayMs(index), this.step.tierDurationMs);
      const scale = t === 0 ? 0 : easeOutBack(t);
      tier.visible = t > 0;
      tier.scale.setScalar(Math.max(scale, Number.EPSILON));
    });
  }

  dispose(): void {
    this.tiers.forEach((tier) => tier.geometry.dispose());
    this.material.dispose();
  }
}
