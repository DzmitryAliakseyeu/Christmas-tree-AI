import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { GiftsStep } from '../../steps/gifts.step';
import { GIFT_RIBBON, GIFTS, GiftGeometry, giftPosition } from '../../tree-geometry';
import { delayedProgress, easeOutBack, easeOutCubic } from '../easing';
import { GIFT_MATERIAL, TREE_PALETTE } from '../tree-scene.config';
import { TreePart } from '../tree-part';

/** Насколько подарок повёрнут в начале появления, прежде чем «довернуться» на место. */
const POP_SPIN_RAD = Math.PI / 3;

/** Подарки: коробки с лентами крест-накрест выпрыгивают из-под ёлки по очереди. */
export class GiftsPart extends TreePart {
  readonly object = new Group();

  private readonly ribbonMaterial = new MeshStandardMaterial({
    color: TREE_PALETTE.giftRibbon,
    ...GIFT_MATERIAL.ribbon,
  });
  private readonly boxes: Group[];

  constructor(readonly step: GiftsStep) {
    super();

    const colors = TREE_PALETTE.gifts;
    this.boxes = GIFTS.map((gift, index) => {
      const box = this.buildGift(gift, colors[index % colors.length]);
      box.position.copy(giftPosition(gift));
      this.object.add(box);
      return box;
    });
    this.update(0);
  }

  update(elapsedMs: number): void {
    const total = this.boxes.length;

    this.boxes.forEach((box, index) => {
      const t = delayedProgress(
        elapsedMs,
        this.step.popDelayMs(index, total),
        this.step.popDurationMs,
      );

      box.visible = t > 0;
      box.scale.setScalar(t === 0 ? Number.EPSILON : easeOutBack(t));
      box.rotation.y = GIFTS[index].rotationY + (1 - easeOutCubic(t)) * POP_SPIN_RAD;
    });
  }

  dispose(): void {
    this.ribbonMaterial.dispose();
    this.object.traverse((node) => {
      if (node instanceof Mesh) {
        node.geometry.dispose();
        if (node.material !== this.ribbonMaterial) {
          (node.material as MeshStandardMaterial).dispose();
        }
      }
    });
  }

  /** Коробка с основанием в начале координат группы и двумя лентами вокруг неё. */
  private buildGift(gift: GiftGeometry, color: number): Group {
    const { width, height, depth } = gift;
    const { width: ribbonWidth, raise } = GIFT_RIBBON;
    const group = new Group();

    const paper = new Mesh(
      new BoxGeometry(width, height, depth),
      new MeshStandardMaterial({ color, ...GIFT_MATERIAL.paper }),
    );
    const ribbonAcross = new Mesh(
      new BoxGeometry(width + raise * 2, height + raise * 2, ribbonWidth),
      this.ribbonMaterial,
    );
    const ribbonAlong = new Mesh(
      new BoxGeometry(ribbonWidth, height + raise * 2, depth + raise * 2),
      this.ribbonMaterial,
    );

    for (const mesh of [paper, ribbonAcross, ribbonAlong]) {
      mesh.position.y = height / 2;
      group.add(mesh);
    }
    return group;
  }
}
