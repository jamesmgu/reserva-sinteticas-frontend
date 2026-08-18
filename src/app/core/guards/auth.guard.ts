import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Si hay un token guardado, lo dejamos pasar
  if (authService.getToken()) {
    return true;
  }

  // Si no hay token, lo pateamos de vuelta al login
  router.navigate(['/login']);
  return false;
};
