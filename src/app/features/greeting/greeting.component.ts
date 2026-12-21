import { ChangeDetectionStrategy, Component } from '@angular/core';
import { GREETING_TEXT, GREETING_YEAR } from './greeting.config';

/**
 * Объёмная цветная надпись «Merry Christmas 2026» под ёлкой.
 * Объём — CSS: слой-экструзия из стопки теней под текстом с градиентной заливкой.
 */
@Component({
  selector: 'app-greeting',
  imports: [],
  templateUrl: './greeting.component.html',
  styleUrl: './greeting.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GreetingComponent {
  protected readonly text = `${GREETING_TEXT} ${GREETING_YEAR}`;
}
