import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiServiceService } from '../authService/api-service.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  email = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  constructor(private api: ApiServiceService, private router: Router) {}

  login() {
    this.errorMessage = '';
    this.isLoading = true;

    this.api.login(this.email, this.password).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));

        this.router.navigate(['/home']);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.errorMessage = err.error.message || 'Invalid login credentials';
      }
    });
  }
}
