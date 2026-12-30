import { CommonModule } from '@angular/common';
import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  standalone: true,
  selector: 'app-add-product',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './add-product.component.html',
   styleUrls: ['./add-product.component.scss'],
})
export class AddProductComponent implements OnDestroy {

  name = '';
  price = '';
  description = '';
  category_id = '';
  images: File[] = [];
  previews: string[] = [];
  saving = false;
  error = '';

  private toast = inject(ToastService);
  private router = inject(Router);

  constructor(private api: ApiServiceService) {}

  onFileChange(event: any) {
    this.clearPreviews();
    this.images = Array.from(event.target.files as FileList);
    this.previews = this.images.map(file => URL.createObjectURL(file));
  }

  submit(form: NgForm) {
    if (this.saving) return;
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }
    const data = new FormData();
    data.append("name", this.name);
    data.append("price", this.price);
    data.append("description", this.description);
    data.append("category_id", this.category_id);

    for (let img of this.images) {
      data.append("images", img); // For multiple images
    }

    this.saving = true;
    this.error = '';
    this.api.addProduct(data).subscribe({
      next: () => {
        this.saving = false;
        this.toast.show('Product added', 'ok', { label: 'View products', path: '/products' });
        this.images = [];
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
        this.error = err.error?.message || 'Could not upload the product. Please try again.';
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
