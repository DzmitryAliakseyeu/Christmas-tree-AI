import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SnowComponent } from './features/background/snow.component';
import { GreetingComponent } from './features/greeting/greeting.component';
import { PlayerComponent } from './features/player/player.component';
import { TreeComponent } from './features/tree/tree.component';

/**
 * Корень приложения. До нажатия Start показывает только заголовок и кнопку;
 * клик — это жест пользователя, после которого браузер разрешает звук, поэтому
 * сцена (ёлка, снег, надпись) и плеер создаются и стартуют уже после него.
 */
@Component({
  selector: 'app-root',
  imports: [SnowComponent, GreetingComponent, PlayerComponent, TreeComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly started = signal(false);

  protected start(): void {
    this.started.set(true);
  }
}
