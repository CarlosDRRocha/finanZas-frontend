import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toasts', standalone: true,
  template: `
    <div class="toasts" aria-live="polite">
      @for (t of toast.toasts(); track t.id) {
        <div class="toast" [class]="t.kind" role="status">
          <span>{{ t.message }}</span>
          <button class="ghost" (click)="toast.dismiss(t.id)" aria-label="Fechar aviso">×</button>
        </div>
      }
    </div>`,
})
export class ToastComponent {
  readonly toast = inject(ToastService);
}
