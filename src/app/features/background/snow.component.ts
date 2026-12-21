import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { snowflakes } from './snow.config';
import { SnowStep } from './snow.step';

/**
 * Снегопад на весь экран. Начинается вместе с этапом `SnowStep` и идёт,
 * пока этап не сброшен (перезапуск сборки).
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
  private readonly step = inject(SnowStep);

  protected readonly flakes = snowflakes();
  protected readonly active = computed(() => this.step.state() !== 'idle');
}
