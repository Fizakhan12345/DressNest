import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { ToastService } from '../../core/services/toast.service';
import { Observable } from 'rxjs';
import { shrinkPhoto } from '../../core/shrink-photo';
import { errorText } from '../../core/error-text';

@Component({
  standalone: true,
  selector: 'app-add-product',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './add-product.component.html',
   styleUrls: ['./add-product.component.scss'],
})
export class AddProductComponent implements OnInit, OnDestroy {

  name = '';
  price = '';
  description = '';
  category_id = '';
  images: File[] = [];
  previews: string[] = [];

  // Only used when editing a product that is already in the shop
  productId: number | null = null;
  savedPhotos: string[] = [];
  removedPhotos: string[] = [];
  loading = false;

  /** 'sizes': one quantity per size. 'single': one quantity, for sarees, bags and other items without sizes. */
  quantityMode: 'sizes' | 'single' = 'sizes';
  quantity: number | null = null;
  readonly maxPhotos = 10;
  dragging = false;
  preparing = false;
  saving = false;
  categories: { category_id: number; name: string }[] = [];
  sizes: { size: string; stock: number | null }[] = ['XS', 'S', 'M', 'L', 'XL'].map(size => ({ size, stock: null }));
  error = '';

  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor(public api: ApiServiceService) {}

  ngOnInit() {
    if (!this.isBrowser) return;
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) this.loadProduct(id);
    this.api.getCategories().subscribe({
      next: (list) => this.categories = list,
      error: () => this.error = 'Could not load the categories. Check that the backend is running.',
    });
  }

  private loadProduct(id: number) {
    this.productId = id;
    this.loading = true;
    this.api.getProduct(id).subscribe({
      next: ({ product, variants }) => {
        this.loading = false;
        this.name = product.name;
        this.price = String(Number(product.price));
        this.description = product.description ?? '';
        this.category_id = product.category_id;
        this.savedPhotos = product.images;
        const single = variants.find((v: any) => v.size === null);
        const sized = variants.filter((v: any) => v.size !== null);
        this.quantityMode = single && (single.stock_qty > 0 || !sized.length) ? 'single' : 'sizes';
        this.quantity = single?.stock_qty ?? null;
        this.sizes.forEach(s => s.stock = sized.find((v: any) => v.size === s.size)?.stock_qty ?? null);
      },
      error: () => {
        this.loading = false;
        this.error = 'Could not load this product. Go back and try again.';
      },
    });
  }

  /** What is sent to the backend: every size with a quantity */
  get stock(): { size: string | null; stock: number }[] {
    const rows = this.quantityMode === 'single' ? [{ size: null, stock: this.quantity }] : this.sizes;
    return rows.filter((r): r is { size: string | null; stock: number } => r.stock !== null && Number.isInteger(r.stock) && r.stock >= 0);
  }

  get totalStock() {
    return this.stock.reduce((sum, r) => sum + r.stock, 0);
  }

  get photoCount() {
    return this.savedPhotos.length + this.images.length;
  }

  onFileChange(event: any) {
    this.addPhotos(event.target.files);
    event.target.value = ''; // so the same photo can be chosen again after removing it
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging = false;
    if (event.dataTransfer) this.addPhotos(event.dataTransfer.files);
  }

  /** Adds to the photos chosen before, so they can be picked in several goes */
  private async addPhotos(list: FileList) {
    const files = Array.from(list); // copied now: the browser empties the list
    this.error = '';
    this.preparing = true;
    for (const file of files) {
      if (!/^image\/(jpe?g|png|webp|avif|gif)$/.test(file.type)) {
        this.error = `${file.name} is not a JPG, PNG, WEBP, AVIF or GIF photo.`;
        continue;
      }
      if (this.photoCount >= this.maxPhotos) {
        this.error = `A product can have at most ${this.maxPhotos} photos.`;
        break;
      }
      const photo = await shrinkPhoto(file);
      const total = this.images.reduce((sum, image) => sum + image.size, 0);
      if (!photo) this.error = `${file.name} is too large. Please use a photo under 4 MB.`;
      else if (total + photo.size > 4 * 1024 * 1024) this.error = 'These photos are too large together. Save the product first, then add more with Edit.';
      else {
        this.images.push(photo);
        this.previews.push(URL.createObjectURL(photo));
      }
    }
    this.preparing = false;
  }

  removeNewPhoto(index: number) {
    URL.revokeObjectURL(this.previews[index]);
    this.images.splice(index, 1);
    this.previews.splice(index, 1);
  }

  removeSavedPhoto(name: string) {
    this.savedPhotos = this.savedPhotos.filter(p => p !== name);
    this.removedPhotos.push(name);
  }

  submit(form: NgForm) {
    if (this.saving) return;
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    if (!this.stock.length) {
      this.error = this.quantityMode === 'single'
        ? 'Fill in the quantity, otherwise nobody can buy it.'
        : 'Fill in the quantity of at least one size, otherwise nobody can buy it.';
      return;
    }
    const data = new FormData();
    data.append("name", this.name);
    data.append("price", this.price);
    data.append("description", this.description);
    data.append("category_id", this.category_id);

    data.append("sizes", JSON.stringify(this.stock));
    if (this.productId) data.append("remove", JSON.stringify(this.removedPhotos));

    for (let img of this.images) {
      data.append("images", img); // For multiple images
    }

    this.saving = true;
    this.error = '';
    const request: Observable<any> = this.productId ? this.api.adminUpdateProduct(this.productId, data) : this.api.addProduct(data);
    request.subscribe({
      next: () => {
        this.saving = false;
        if (this.productId) {
          this.toast.show('Product saved');
          this.router.navigate(['/admin'], { queryParams: { tab: 'products' } });
          return;
        }
        this.toast.show('Product added', 'ok', { label: 'View products', path: '/products' });
        this.images = [];
        this.sizes.forEach(s => s.stock = null);
        this.quantity = null;
        this.clearPreviews();
        form.resetForm({ name: '', price: '', description: '', category_id: '' });
      },
      error: (err) => {
        this.saving = false;
        if (err.status === 401 || err.status === 403) {
          this.toast.error('Your admin session has ended. Please log in again.');
          this.signOut();
          return;
        }
        this.error = errorText(err, 'Could not upload the product. Please try again.');
      }
    });
  }

  signOut() {
    localStorage.removeItem('adminToken');
    this.router.navigate(['/admin/login']);
  }

  private clearPreviews() {
    this.previews.forEach(url => URL.revokeObjectURL(url));
    this.previews = [];
  }

  ngOnDestroy() {
    this.clearPreviews();
  }
}
