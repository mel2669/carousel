import { Component } from '@angular/core';
import { LDemoComponent } from './l-demo/l-demo.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LDemoComponent],
  template: '<app-l-demo></app-l-demo>',
})
export class AppComponent {}
