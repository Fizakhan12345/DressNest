import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ApiServiceService } from '../authService/api-service.service';
import { ShopService } from '../core/services/shop.service';
import { errorText } from '../core/error-text';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  email = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  showPassword = false;
  private shop = inject(ShopService);
  private route = inject(ActivatedRoute);

  constructor(private api: ApiServiceService, private router: Router) {}

 login() {
  if (this.isLoading) return;
  this.errorMessage = '';
  this.isLoading = true;

  this.api.login(this.email, this.password).subscribe({
    next: (res: any) => {
      this.isLoading = false;

      const body = res.body || res;  // observe:response ke saath res.body use karo

      if (body.token) {
        localStorage.setItem('token', body.token);
        localStorage.setItem('user', JSON.stringify(body.user));
        this.shop.signedIn();
        // Go back to the page that asked for sign-in, otherwise home
        const back = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigateByUrl(back?.startsWith('/') && !back.startsWith('//') ? back : '/home');
      } else {
        this.errorMessage = 'Token not received';
      }
    },
    error: (err: any) => {
      this.isLoading = false;
      this.errorMessage = errorText(err, 'Invalid login credentials');
    }
  });
}
}
