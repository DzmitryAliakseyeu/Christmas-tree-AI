import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  OnInit,
  viewChild,
} from '@angular/core';
import { TreeTimelineService } from '../../core/services/tree-timeline.service';
import { BranchesPart } from './scene/parts/branches.part';
import { GarlandPart } from './scene/parts/garland.part';
import { GiftsPart } from './scene/parts/gifts.part';
import { OrnamentsPart } from './scene/parts/ornaments.part';
import { StarPart } from './scene/parts/star.part';
import { TrunkPart } from './scene/parts/trunk.part';
import { TreePart } from './scene/tree-part';
import { TreeScene } from './scene/tree-scene';
import { TreeSceneFactory } from './scene/tree-scene.factory';
import { BranchesStep } from './steps/branches.step';
import { GarlandStep } from './steps/garland.step';
import { GiftsStep } from './steps/gifts.step';
import { OrnamentsStep } from './steps/ornaments.step';
import { StarStep } from './steps/star.step';
import { TrunkStep } from './steps/trunk.step';

@Component({
  selector: 'app-tree',
  imports: [],
  templateUrl: './tree.component.html',
  styleUrl: './tree.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeComponent implements OnInit {
  protected readonly timeline = inject(TreeTimelineService);

  private readonly sceneFactory = inject(TreeSceneFactory);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  /** Части ёлки в порядке, совпадающем с порядком этапов в `provideTreeBuildSteps()`. */
  private readonly parts: readonly TreePart[] = [
    new TrunkPart(inject(TrunkStep)),
    new BranchesPart(inject(BranchesStep)),
    new GarlandPart(inject(GarlandStep)),
    new OrnamentsPart(inject(OrnamentsStep)),
    new StarPart(inject(StarStep)),
    new GiftsPart(inject(GiftsStep)),
  ];

  private scene: TreeScene | null = null;

  constructor() {
    afterNextRender(() => {
      this.scene = this.sceneFactory.create(this.canvas().nativeElement, this.parts);
      this.scene.start();
    });
    inject(DestroyRef).onDestroy(() => this.scene?.dispose());
  }

  ngOnInit(): void {
    void this.timeline.play();
  }

  protected replay(): void {
    this.scene?.resetProgress();
    void this.timeline.restart();
  }
}
