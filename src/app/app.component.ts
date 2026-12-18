import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TreeComponent } from './features/tree/tree.component';

@Component({
  selector: 'app-root',
  imports: [TreeComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
