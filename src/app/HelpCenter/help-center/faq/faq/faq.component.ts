import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteService } from '../../../../core/services/site.service';
import { Faq } from './faq.data';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.scss'
})
export class FaqComponent {
  private site = inject(SiteService);
  faqs = computed<Faq[]>(() => this.site.faqs().map(f => ({ ...f, expanded: false })));
  search = '';
  category = '';
  categories = computed(() => [...new Set(this.site.faqs().map(f => f.category))]);

  constructor(route: ActivatedRoute) {
    this.search = route.snapshot.queryParamMap.get('q') ?? '';
    this.category = route.snapshot.queryParamMap.get('category') ?? '';
  }

  isVisible(faq: Faq): boolean {
    const text = `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase();
    const words = this.search.toLowerCase().split(/\s+/).filter(Boolean);
    return (!this.category || faq.category === this.category) && words.every(w => text.includes(w));
  }

  get anyVisible(): boolean {
    return this.faqs().some(f => this.isVisible(f));
  }

  togglePanel(index: number) {
    this.faqs()[index].expanded = !this.faqs()[index].expanded;
  }
}
