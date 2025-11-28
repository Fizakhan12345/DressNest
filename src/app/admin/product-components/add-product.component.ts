import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiServiceService } from '../../authService/api-service.service';

@Component({
  standalone: true,
  selector: 'app-add-product',
  imports: [FormsModule, RouterModule],
  templateUrl: './add-product.component.html',
   styleUrls: ['./add-product.component.scss'],
})
export class AddProductComponent {

  name = '';
  price = '';
  description = '';
  category_id = '';
  images: File[] = [];

  constructor(private api: ApiServiceService) {}

  onFileChange(event: any) {
    this.images = event.target.files;
  }

  submit() {
    const data = new FormData();
    data.append("name", this.name);
    data.append("price", this.price);
    data.append("description", this.description);
    data.append("category_id", this.category_id);

    for (let img of this.images) {
      data.append("images", img); // For multiple images
    }

    this.api.addProduct(data).subscribe(res => {
      alert("Product Added!");
    });
  }
}
