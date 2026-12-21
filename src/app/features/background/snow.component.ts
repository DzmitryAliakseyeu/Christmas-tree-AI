import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TreeTimelineService } from '../../core/services/tree-timeline.service';
import { snowflakes } from './snow.config';

/**
 * Снегопад на весь экран. Начинается, когда ёлка собрана
 * (таймлайн в состоянии `completed`), и исчезает при перезапуске.
 * Снежинки — DOM-элементы с CSS-анимацией; параметры каждой приходят
 * через custom properties из `snowflakes()`.
 */
@Component({
  selector: 'app-snow',
  imports: [],
  templateUrl: './snow.component.html',
  styleUrl: './snow.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SnowComponent {
  private readonly timeline = inject(TreeTimelineService);

  protected readonly flakes = snowflakes();
  protected readonly active = computed(() => this.timeline.status() === 'completed');
}
