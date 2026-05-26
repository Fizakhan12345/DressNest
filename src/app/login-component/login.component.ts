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

      const body = res.body || res;  // observe:response ke saath res.body use karo
      console.log('Full response:', body);  // ← dekho kya aa raha hai

      if (body.token) {
        localStorage.setItem('token', body.token);
        localStorage.setItem('user', JSON.stringify(body.user));
        this.router.navigate(['/home']);
      } else {
        this.errorMessage = 'Token not received';
      }
    },
    error: (err: any) => {
      this.isLoading = false;
      console.log('Error:', err);  // ← error bhi dekho
      this.errorMessage = err.error?.message || 'Invalid login credentials';
    }
  });
}
}
