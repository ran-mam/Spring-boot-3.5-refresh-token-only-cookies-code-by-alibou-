import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const token = authService.getAccessToken();
  if (!token) {
    router.navigate(['/login']);
    return false;
  }

  const expectedRole = route.data['roles'] as string | undefined;
  if (expectedRole) {
    const userRole = authService.getRole();
    const hasRole = expectedRole.includes(userRole);
    if (!hasRole) {
      return router.parseUrl('/dashboard');
    }
  }

  return true;
};
