import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { GreetingComponent } from './greeting.component';
import { GREETING_TEXT, GREETING_YEAR } from './greeting.config';

describe('GreetingComponent', () => {
  it('renders the greeting with the year and an aria-hidden depth layer for the 3D effect', async () => {
    await TestBed.configureTestingModule({ imports: [GreetingComponent] }).compileComponents();
    const fixture = TestBed.createComponent(GreetingComponent);
    fixture.detectChanges();

    const expected = `${GREETING_TEXT} ${GREETING_YEAR}`;
    const face = fixture.nativeElement.querySelector('.greeting__face') as HTMLElement;
    const depth = fixture.nativeElement.querySelector('.greeting__depth') as HTMLElement;
    expect(face.textContent?.trim()).toBe(expected);
    expect(depth.textContent?.trim()).toBe(expected);
    expect(depth.getAttribute('aria-hidden')).toBe('true');
  });
});
