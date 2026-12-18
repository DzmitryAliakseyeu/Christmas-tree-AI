import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { TreeTimelineService } from '../../core/services/tree-timeline.service';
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
  protected readonly trunk = inject(TrunkStep);

  ngOnInit(): void {
    void this.timeline.play();
  }

  protected replay(): void {
    void this.timeline.restart();
  }
}
