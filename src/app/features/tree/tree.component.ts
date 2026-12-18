import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { TreeTimelineService } from '../../core/services/tree-timeline.service';
import { BranchesStep } from './steps/branches.step';
import { GarlandStep } from './steps/garland.step';
import { TrunkStep } from './steps/trunk.step';
import {
  BRANCH_TIER_POINTS,
  GARLAND_BULB_POINTS,
  GARLAND_BULB_RADIUS,
  GarlandBulbPoint,
  TREE_VIEW_BOX,
  TRUNK_RECT,
} from './tree-geometry';

interface BranchTierView {
  readonly points: string;
  readonly delayMs: number;
}

interface GarlandBulbView extends GarlandBulbPoint {
  readonly delayMs: number;
  /** Индекс цвета лампочки; цвета чередуются по кругу в SCSS. */
  readonly colorIndex: number;
}

/** Количество чередующихся цветов лампочек (см. `$garland-colors` в SCSS). */
const GARLAND_COLOR_COUNT = 4;

@Component({
  selector: 'app-tree',
  imports: [],
  templateUrl: './tree.component.html',
  styleUrl: './tree.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeComponent implements OnInit {
  protected readonly timeline = inject(TreeTimelineService);
  protected readonly trunk = inject(TrunkStep);
  protected readonly branches = inject(BranchesStep);
  protected readonly garland = inject(GarlandStep);

  protected readonly viewBox = TREE_VIEW_BOX;
  protected readonly trunkRect = TRUNK_RECT;
  protected readonly bulbRadius = GARLAND_BULB_RADIUS;
  protected readonly tiers: readonly BranchTierView[] = BRANCH_TIER_POINTS.map((points, index) => ({
    points,
    delayMs: this.branches.tierDelayMs(index),
  }));
  protected readonly bulbs: readonly GarlandBulbView[] = GARLAND_BULB_POINTS.map(
    (point, index, all) => ({
      ...point,
      delayMs: this.garland.bulbDelayMs(index, all.length),
      colorIndex: index % GARLAND_COLOR_COUNT,
    }),
  );

  ngOnInit(): void {
    void this.timeline.play();
  }

  protected replay(): void {
    void this.timeline.restart();
  }
}
