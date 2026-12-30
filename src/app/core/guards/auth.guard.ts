import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';

/** Customer pages: go to sign-in, then come back. */
export const authGuard: CanActivateFn = (_route, state) => {
  if (isPlatformServer(inject(PLATFORM_ID)) || localStorage.getItem('user')) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Admin pages: the backend still checks the token, this only avoids showing a form that cannot work. */
export const adminGuard: CanActivateFn = () => {
  if (isPlatformServer(inject(PLATFORM_ID)) || localStorage.getItem('adminToken')) return true;
  return inject(Router).createUrlTree(['/admin/login']);
};
