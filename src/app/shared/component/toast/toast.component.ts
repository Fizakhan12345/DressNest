import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="fixed z-[3000] bottom-5 inset-x-5 sm:left-auto sm:w-96 space-y-3" aria-live="polite">
      <div *ngFor="let t of toast.toasts(); trackBy: byId"
           class="animate-panel flex items-center gap-4 px-5 py-4 text-white shadow-xl"
           [ngClass]="t.type === 'error' ? 'bg-red-800' : 'bg-ink'">
        <p class="flex-1 text-sm">{{ t.text }}</p>
        <a *ngIf="t.link" [routerLink]="t.link.path" (click)="toast.close(t.id)"
           class="text-sm font-medium underline underline-offset-4 whitespace-nowrap">{{ t.link.label }}</a>
        <button type="button" (click)="toast.close(t.id)" aria-label="Dismiss message"
                class="text-white/70 hover:text-white">✕</button>
      </div>
    </div>
  `,
})
export class ToastComponent {
  toast = inject(ToastService);
  byId = (_: number, t: { id: number }) => t.id;
}
