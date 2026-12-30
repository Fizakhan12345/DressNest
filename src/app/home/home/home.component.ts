import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { OCCASIONS, Occasion } from '../../core/config/categories';
import { Product } from '../../core/services/shop.service';
import { SiteService } from '../../core/services/site.service';
import { ToastService } from '../../core/services/toast.service';
import { RevealDirective } from '../../shared/reveal.directive';
import { MoneyPipe } from '../../shared/money.pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RevealDirective, MoneyPipe, FormsModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  api = inject(ApiServiceService);
  private toast = inject(ToastService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** One card per category, new ones from the admin page too */
  categories = inject(SiteService).categories;

  headline = 'Elevate every moment with fashion that speaks elegance.'.split(' ');

  products: Product[] = [];

  /** "What are you dressing for?": one chosen occasion, and products of its category */
  occasions = OCCASIONS.map(o => ({ ...o }));
  occasion: Occasion = this.occasions[0];
  previousOccasion?: Occasion;
  occasionProducts: Product[] = [];
  private allProducts: Product[] = [];

  chooseOccasion(occasion: Occasion) {
    if (occasion !== this.occasion) this.previousOccasion = this.occasion;
    this.occasion = occasion;
    this.occasionProducts = this.allProducts
      .filter(p => p.category_name?.toLowerCase() === occasion.category.toLowerCase())
      .slice(0, 3);
  }
  newsletterEmail = '';
  subscribing = false;

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.api.getProducts().subscribe({
      next: (data: Product[]) => {
        this.allProducts = data;
        this.chooseOccasion(this.occasion);
        const newest = [...data].sort((a, b) => b.product_id - a.product_id);
        // The newest of each category first, so the row shows variety
        const seen = new Set<string | undefined>();
        const [first, rest] = [[] as Product[], [] as Product[]];
        for (const p of newest) {
          (seen.has(p.category_name) ? rest : first).push(p);
          seen.add(p.category_name);
        }
        this.products = [...first, ...rest].slice(0, 4);
      },
      error: () => { /* the row stays hidden; the products page explains the problem */ }
    });
  }

  /** There is no newsletter endpoint, so the request reaches the shop through the contact form endpoint. */
  subscribe() {
    if (!this.newsletterEmail || this.subscribing) return;
    this.subscribing = true;
    this.api.submitContact({
      name: 'Newsletter', email: this.newsletterEmail, message: 'Please add me to the newsletter.',
    }).subscribe({
      next: () => {
        this.toast.show('Subscribed. Look out for our next drop.');
        this.newsletterEmail = '';
        this.subscribing = false;
      },
      error: () => {
        this.toast.error('Could not subscribe you. Please try again.');
        this.subscribing = false;
      }
    });
  }
}
