import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PlayerComponent } from './features/player/player.component';
import { TreeComponent } from './features/tree/tree.component';

@Component({
  selector: 'app-root',
  imports: [PlayerComponent, TreeComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
