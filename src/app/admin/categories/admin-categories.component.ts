import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiServiceService } from '../../authService/api-service.service';
import { CATEGORIES } from '../../core/config/categories';
import { errorText } from '../../core/error-text';
import { SiteService } from '../../core/services/site.service';
import { ToastService } from '../../core/services/toast.service';
import { shrinkPhoto } from '../../core/shrink-photo';
import { AdminSession } from '../admin-session.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-categories.component.html',
})
export class AdminCategoriesComponent implements OnInit, OnDestroy {
  private api = inject(ApiServiceService);
  private site = inject(SiteService);
  private toast = inject(ToastService);
  private session = inject(AdminSession);
  @ViewChild('nameBox') nameBox?: ElementRef<HTMLInputElement>;

  categories: any[] = [];
  loading = true;
  saving = false;
  error = '';

  /** null while adding a new one */
  editing: any = null;
  name = '';
  description = '';
  file: File | null = null;
  preview = '';
  removeImage = false;

  ngOnInit() { this.load(); }
  ngOnDestroy() { this.clearPreview(); }

  private load() {
    this.api.adminCategories().subscribe({
      next: list => { this.categories = list; this.loading = false; },
      error: err => { this.loading = false; this.session.fail(err, 'Could not load the categories'); },
    });
  }

  /** The photo shoppers see for this category */
  photo(c: any): string {
    if (c.image) return this.api.imageUrl(c.image);
    const own = CATEGORIES.find(x => x.category.toLowerCase() === c.name.toLowerCase());
    return own?.image ?? this.api.imageUrl(c.product_image);
  }
  fallback(c: any, img: HTMLImageElement) {
    const own = CATEGORIES.find(x => x.category.toLowerCase() === c.name.toLowerCase());
    img.onerror = null;
    img.src = own?.fallback ?? '/assets/images/no-image.svg';
  }

  async choose(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.error = '';
    if (!/^image\/(jpe?g|png|webp|avif|gif)$/.test(file.type)) { this.error = 'Please choose a JPG, PNG, WEBP, AVIF or GIF photo.'; return; }
    const small = await shrinkPhoto(file);
    if (!small) { this.error = 'This photo is too large. Please use one under 4 MB.'; return; }
    this.clearPreview();
    this.file = small;
    this.preview = URL.createObjectURL(small);
    this.removeImage = false;
  }

  dropPhoto() {
    this.clearPreview();
    this.file = null;
    this.removeImage = !!this.editing?.image;
  }

  get formPhoto(): string {
    return this.preview || (this.editing?.image && !this.removeImage ? this.api.imageUrl(this.editing.image) : '');
  }

  edit(c: any) {
    this.reset();
    this.editing = c;
    this.name = c.name;
    this.description = c.description ?? '';
    this.nameBox?.nativeElement.focus();
  }

  reset() {
    this.clearPreview();
    this.editing = null;
    this.file = null;
    this.removeImage = false;
    this.name = this.description = this.error = '';
  }

  save() {
    if (this.saving) return;
    if (!this.name.trim()) { this.error = 'Enter a category name'; return; }
    const data = new FormData();
    data.append('name', this.name);
    data.append('description', this.description);
    if (this.file) data.append('image', this.file);
    if (this.removeImage) data.append('remove_image', '1');
    this.saving = true;
    this.error = '';
    const text = this.editing ? 'Category saved' : `${this.name.trim()} added. It shows on the home page now.`;
    this.api.adminSaveCategory(this.editing?.category_id ?? null, data).subscribe({
      next: () => { this.saving = false; this.toast.show(text); this.reset(); this.refresh(); },
      error: err => {
        this.saving = false;
        if (err.status === 401 || err.status === 403) this.session.fail(err, '');
        else this.error = errorText(err, 'Could not save the category');
      },
    });
  }

  remove(c: any) {
    if (!confirm(`Delete the category "${c.name}"? This cannot be undone.`)) return;
    this.api.adminDeleteCategory(c.category_id).subscribe({
      next: () => { if (this.editing === c) this.reset(); this.toast.show(`${c.name} deleted`); this.refresh(); },
      error: err => this.session.fail(err, 'Could not delete the category'),
    });
  }

  private refresh() { this.load(); this.site.loadCategories(); }
  private clearPreview() { if (this.preview) URL.revokeObjectURL(this.preview); this.preview = ''; }
}
