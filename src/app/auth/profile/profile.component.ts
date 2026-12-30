import { CommonModule } from '@angular/common';
import { Component, effect, inject, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { STATUS_TEXT, ShopService } from '../../core/services/shop.service';
import { ToastService } from '../../core/services/toast.service';
interface User {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
}
import { MoneyPipe } from '../../shared/money.pipe';
import { errorText } from '../../core/error-text';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, MoneyPipe,FormsModule,RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent {
  shop = inject(ShopService);
  api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private router = inject(Router);

  tab: 'details' | 'orders' | 'wishlist' = 'details';
  user: User = { first_name: '', last_name: '', email: '', phone: '', address: '', city: '', state: '', country: '' };

  statusText = STATUS_TEXT;
  saving = false;
  private loaded = false;

  constructor() {
    // Once we know who is signed in, get the latest details and orders from the backend
    effect(() => {
      const account = this.shop.user();
      if (!account || this.loaded) return;
      this.loaded = true;
      untracked(() => {
        this.fill(account);
        this.api.getProfile().subscribe({ next: (u) => this.fill(u), error: () => {} });
        this.shop.loadOrders().subscribe({ error: () => this.toast.error('Could not load your orders') });
      });
    });
  }

  private fill(account: any) {
    for (const key of Object.keys(this.user) as (keyof User)[]) this.user[key] = account[key] ?? '';
  }

  get ordersCount() { return this.shop.orders().length; }
  get wishlistCount() { return this.shop.wishlist().length; }
  get initial() { return (this.user.first_name || this.user.email || '?').charAt(0).toUpperCase(); }

  saveProfile() {
    this.saving = true;
    this.shop.saveProfile(this.user).subscribe({
      next: () => {
        this.saving = false;
        this.toast.show('Profile saved');
      },
      error: (err) => {
        this.saving = false;
        this.toast.error(errorText(err, 'Could not save your profile. Please try again.'));
      },
    });
  }

  signOut() {
    this.shop.signOut();
    this.router.navigate(['/home']);
  }
}
