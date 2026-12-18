import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { TreeTimelineService } from '../../core/services/tree-timeline.service';
import { BranchesStep } from './steps/branches.step';
import { TrunkStep } from './steps/trunk.step';
import { BRANCH_TIER_POINTS, TREE_VIEW_BOX, TRUNK_RECT } from './tree-geometry';

interface BranchTierView {
  readonly points: string;
  readonly delayMs: number;
}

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

  protected readonly viewBox = TREE_VIEW_BOX;
  protected readonly trunkRect = TRUNK_RECT;
  protected readonly tiers: readonly BranchTierView[] = BRANCH_TIER_POINTS.map((points, index) => ({
    points,
    delayMs: this.branches.tierDelayMs(index),
  }));

  ngOnInit(): void {
    void this.timeline.play();
  }

  protected replay(): void {
    void this.timeline.restart();
  }
}
