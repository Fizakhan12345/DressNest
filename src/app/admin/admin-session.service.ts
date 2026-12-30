import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { errorText } from '../core/error-text';
import { ToastService } from '../core/services/toast.service';

/** Shared by the admin sections: what happens when a request fails, and signing out */
@Injectable({ providedIn: 'root' })
export class AdminSession {
  private toast = inject(ToastService);
  private router = inject(Router);

  fail(err: any, text: string) {
    if (err.status === 401 || err.status === 403) {
      if (!localStorage.getItem('adminToken')) return; // several requests can fail together
      this.toast.error('Your admin session has ended. Please log in again.');
      this.signOut();
      return;
    }
    this.toast.error(errorText(err, text));
  }

  signOut() {
    localStorage.removeItem('adminToken');
    this.router.navigate(['/admin/login']);
  }
}
