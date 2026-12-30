import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ApiServiceService } from '../../authService/api-service.service';
import { FAQS } from '../../HelpCenter/help-center/faq/faq/faq.data';
import { CATEGORIES, ShopCategory } from '../config/categories';

export interface StoreInfo {
  banner: string; phone: string; email: string; hours: string;
  return_days: number; cancel_minutes: number;
}
export interface SiteFaq { question: string; answer: string; category: string }
export interface AboutText { title: string; text: string }

/** Shown until the admin saves something else at /admin, Pages and settings */
const STORE: StoreInfo = {
  banner: '30-day money-back guarantee',
  phone: '+91 6232886118',
  email: 'fizakhan60611@gmail.com',
  hours: 'Mon – Fri: 8:00 AM – 7:00 PM (GMT+13)\nSat & Sun: Closed',
  return_days: 14,
  cancel_minutes: 60,
};
const ABOUT: AboutText = {
  title: 'Fashion that speaks for itself',
  text: 'Trendy Outfits Dress Nest is your go-to destination for timeless style and modern silhouettes. We believe clothing is more than fabric: it is self-expression, confidence and comfort, all stitched into one.\n\nWhether you are elevating your everyday wardrobe or looking for the perfect piece for a special occasion, we curate collections that reflect authenticity, versatility and affordable elegance.',
};

/** Which questions belong to which policy page */
export const POLICIES: Record<string, { title: string; categories: string[] }> = {
  returns:  { title: 'Exchange and returns', categories: ['Returns & Refunds', 'Cancellations', 'Warranty'] },
  shipping: { title: 'Shipping policy',      categories: ['Orders & Delivery'] },
  payment:  { title: 'Payment policy',       categories: ['Payments'] },
  privacy:  { title: 'Privacy policy',       categories: ['Privacy & Data', 'Legal'] },
};

/** Texts, contact details and categories that the admin can change without code */
@Injectable({ providedIn: 'root' })
export class SiteService {
  private api = inject(ApiServiceService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly store = signal<StoreInfo>(STORE);
  readonly faqs = signal<SiteFaq[]>(FAQS);
  readonly about = signal<AboutText>(ABOUT);
  private readonly dbCategories = signal<any[] | null>(null);

  /** The shop's own categories keep their photo and text, and new ones from the admin page join them */
  readonly categories = computed<ShopCategory[]>(() => {
    const saved = this.dbCategories();
    if (!saved) return CATEGORIES.map(c => ({ ...c }));
    const known = (name: string) => CATEGORIES.findIndex(c => c.category.toLowerCase() === name.toLowerCase());
    const place = (name: string) => (known(name) + 1) || CATEGORIES.length + 1;
    return [...saved].sort((a, b) => place(a.name) - place(b.name)).map(c => {
      const own = CATEGORIES[known(c.name)];
      const photo = c.image || (own ? '' : c.product_image);
      return {
        title: own?.title ?? c.name, category: c.name,
        text: c.description || own?.text || '',
        image: photo ? this.api.imageUrl(photo) : own?.image ?? '/assets/images/no-image.svg',
        fallback: own?.fallback ?? '/assets/images/no-image.svg',
        focus: c.image ? '50% 25%' : own?.focus ?? '50% 20%',
      };
    });
  });

  load() {
    if (!this.isBrowser) return;
    // What was read last time shows at once, then the fresh answer replaces it
    try { this.apply(JSON.parse(localStorage.getItem('site') ?? '{}')); } catch { /* storage blocked or damaged */ }
    this.api.getSite().subscribe({
      next: site => {
        this.apply(site);
        try { localStorage.setItem('site', JSON.stringify(site)); } catch { /* storage blocked */ }
      },
      error: () => { /* the shop's own texts stay */ },
    });
    this.loadCategories();
  }

  loadCategories() {
    this.api.getCategories().subscribe({ next: list => this.dbCategories.set(list), error: () => {} });
  }

  apply(site: { store?: StoreInfo; faqs?: SiteFaq[]; about?: AboutText }) {
    if (site?.store) this.store.set({ ...STORE, ...site.store });
    if (Array.isArray(site?.faqs)) this.faqs.set(site.faqs);
    if (site?.about) this.about.set(site.about);
  }
}
