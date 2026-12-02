import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);

  const allowedRoles: string[] = route.data?.['roles'] || [];
  const userRole = authService.getRole();

  if (userRole && allowedRoles.includes(userRole)) {
    return true;
  }

  snackBar.open('No tienes permisos para acceder a esta sección.', 'Cerrar', {
    duration: 3500
  });
  router.navigate(['/dashboard/catalogo']);
  return false;
};
