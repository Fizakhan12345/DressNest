import { HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../config/environment';
import { ShopService } from './shop.service';
import { ToastService } from './toast.service';

/** Sends the customer's login token with every request to our backend. Admin requests carry their own. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const injector = inject(Injector);
  const token = typeof localStorage === 'undefined' ? null : localStorage.getItem('token');
  const ours = req.url.startsWith(environment.apiUrl + '/');
  if (!ours || !token || req.headers.has('Authorization') || req.url.includes('/admin/') || req.url.includes('/auth/login')) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError(err => {
      // Several requests can fail together; react once
      if (err.status === 401 && localStorage.getItem('token') === token) {
        injector.get(ShopService).signOut();
        injector.get(ToastService).error('Your session has ended. Please login again.');
        const router = injector.get(Router);
        if (/^\/(profile|orders|check-out)/.test(router.url)) router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => err);
    }),
  );
};
