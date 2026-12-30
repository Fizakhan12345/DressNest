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
  isLoading = false;

  constructor(private api: ApiServiceService, private router: Router) {}

  login() {
    if (this.isLoading) return;
    this.error = '';
    this.isLoading = true;
    this.api.adminLogin(this.email, this.password).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        localStorage.setItem("adminToken", res.token);
        this.router.navigate(['/admin']);
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err.status === 0 ? 'Cannot reach the server. Check that the backend is running.' : err.error?.message || 'Invalid credentials';
      }
    });
  }
}
