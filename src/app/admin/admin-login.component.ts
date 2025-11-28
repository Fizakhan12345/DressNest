import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { ApiServiceService } from '../authService/api-service.service';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-admin-login',
  imports: [FormsModule, RouterModule,CommonModule],
  templateUrl: './admin-login.component.html',
   styleUrls: ['./admin-login.component.scss'],
})
export class AdminLoginComponent {
  email = '';
  password = '';
  error = '';

  constructor(private api: ApiServiceService, private router: Router) {}

  login() {
    this.api.adminLogin(this.email, this.password).subscribe({
      next: (res: any) => {
        localStorage.setItem("adminToken", res.token);
        this.router.navigate(['/admin/add-product']);
      },
      error: () => this.error = "Invalid credentials"
    });
  }
}
