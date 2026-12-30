import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, forkJoin } from 'rxjs';
import { ApiServiceService } from '../../authService/api-service.service';
import { errorText } from '../../core/error-text';
import { AboutText, POLICIES, SiteFaq, SiteService, StoreInfo } from '../../core/services/site.service';
import { ToastService } from '../../core/services/toast.service';
import { AdminSession } from '../admin-session.service';

/** Policies, questions, contact details and the About page, all editable without code */
@Component({
  selector: 'app-admin-pages',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-pages.component.html',
  styleUrl: './admin-pages.component.scss',
})
export class AdminPagesComponent implements OnInit {
  private api = inject(ApiServiceService);
  private site = inject(SiteService);
  private toast = inject(ToastService);
  private session = inject(AdminSession);

  sections = [
    { value: 'returns', label: 'Return policy', path: '/returns' },
    { value: 'shipping', label: 'Shipping policy', path: '/shipping' },
    { value: 'payment', label: 'Payment policy', path: '/payment' },
    { value: 'privacy', label: 'Privacy policy', path: '/privacy' },
    { value: 'store', label: 'Shop details', path: '/help/contact' },
    { value: 'about', label: 'About page', path: '/about' },
  ];
  section = this.sections[0];

  store!: StoreInfo;
  about!: AboutText;
  faqs: SiteFaq[] = [];
  private saved = '';
  loading = true;
  saving = false;
  error = '';

  ngOnInit() {
    this.api.getSite().subscribe({
      next: site => { this.site.apply(site); this.copy(); this.loading = false; },
      error: err => { this.loading = false; this.error = errorText(err, 'Could not load the texts'); },
    });
  }

  /** Works on copies, so the shop only changes after saving */
  private copy() {
    this.store = { ...this.site.store() };
    this.about = { ...this.site.about() };
    this.faqs = this.site.faqs().map(({ question, answer, category }) => ({ question, answer, category }));
    this.saved = this.state();
  }
  private state() { return JSON.stringify([this.store, this.about, this.faqs]); }
  get dirty() { return this.state() !== this.saved; }

  get topics(): string[] { return POLICIES[this.section.value]?.categories ?? []; }
  get entries(): SiteFaq[] { return this.faqs.filter(f => this.topics.includes(f.category)); }

  open(section: typeof this.section) {
    if (this.dirty && !confirm('You have changes that are not saved. Leave without saving?')) return;
    this.copy();
    this.error = '';
    this.section = section;
  }

  add() {
    this.faqs.push({ question: '', answer: '', category: this.topics[0] });
    setTimeout(() => {
      const boxes = document.querySelectorAll<HTMLInputElement>('.entry input');
      boxes[boxes.length - 1]?.focus();
    });
  }
  remove(entry: SiteFaq) { this.faqs = this.faqs.filter(f => f !== entry); }
  moveUp(entry: SiteFaq) {
    const list = this.entries, before = list[list.indexOf(entry) - 1];
    if (!before) return;
    const [a, b] = [this.faqs.indexOf(before), this.faqs.indexOf(entry)];
    [this.faqs[a], this.faqs[b]] = [this.faqs[b], this.faqs[a]];
  }

  save() {
    if (this.saving) return;
    const { value } = this.section;
    this.error = '';
    if (this.topics.length && this.entries.some(f => !f.question.trim() || !f.answer.trim())) {
      this.error = 'Every part needs a heading and a text. Fill it in or remove it.';
      return;
    }
    const calls: Observable<any>[] = [];
    if (value === 'store' || value === 'returns') calls.push(this.api.adminSaveSite('store', this.store));
    if (value === 'about') calls.push(this.api.adminSaveSite('about', this.about));
    if (this.topics.length) calls.push(this.api.adminSaveSite('faqs', { items: this.faqs }));
    this.saving = true;
    forkJoin(calls).subscribe({
      next: () => {
        this.site.apply({ store: this.store, about: this.about, faqs: this.faqs });
        this.site.load();
        this.copy();
        this.saving = false;
        this.toast.show(`${this.section.label} saved`, 'ok', { label: 'View page', path: this.section.path });
      },
      error: err => {
        this.saving = false;
        if (err.status === 401 || err.status === 403) this.session.fail(err, '');
        else this.error = errorText(err, 'Could not save. Please try again');
      },
    });
  }
  track = (i: number) => i;
}
