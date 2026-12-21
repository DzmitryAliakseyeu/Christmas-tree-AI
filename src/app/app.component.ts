import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SnowComponent } from './features/background/snow.component';
import { PlayerComponent } from './features/player/player.component';
import { TreeComponent } from './features/tree/tree.component';

@Component({
  selector: 'app-root',
  imports: [SnowComponent, PlayerComponent, TreeComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
