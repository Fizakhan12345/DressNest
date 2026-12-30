import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  text: string;
  type: 'ok' | 'error';
  link?: { label: string; path: string };
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  show(text: string, type: Toast['type'] = 'ok', link?: Toast['link']) {
    const id = this.nextId++;
    this.toasts.update(list => [...list.slice(-2), { id, text, type, link }]);
    setTimeout(() => this.close(id), 4500);
  }

  error(text: string, link?: Toast['link']) {
    this.show(text, 'error', link);
  }

  close(id: number) {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}
