import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { LayoutComponent } from './features/layout/layout.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { RegistroComponent } from './features/auth/registro/registro.component';

const loadCatalogo = () =>
  import('./features/catalogo/catalogo.component').then((m) => m.CatalogoComponent);
const loadCatalogoComplejo = () =>
  import('./features/catalogo/catalogo-complejo/catalogo-complejo.component').then(
    (m) => m.CatalogoComplejoComponent
  );
const loadReservaCancha = () =>
  import('./features/reservas/reserva-cancha/reserva-cancha.component').then(
    (m) => m.ReservaCanchaComponent
  );
const loadMisReservas = () =>
  import('./features/reservas/mis-reservas/mis-reservas.component').then(
    (m) => m.MisReservasComponent
  );
const loadGestionReservas = () =>
  import('./features/reservas/gestion-reservas/gestion-reservas.component').then(
    (m) => m.GestionReservasComponent
  );
const loadGestionAdmins = () =>
  import('./features/admin/gestion-admins/gestion-admins.component').then(
    (m) => m.GestionAdminsComponent
  );
const loadGestionComplejos = () =>
  import('./features/admin/gestion-complejos/gestion-complejos.component').then(
    (m) => m.GestionComplejosComponent
  );
const loadDetalleComplejo = () =>
  import('./features/admin/detalle-complejo/detalle-complejo.component').then(
    (m) => m.DetalleComplejoComponent
  );

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },

  // Rutas públicas (Catálogo y disponibilidad sin login)
  { path: 'catalogo', loadComponent: loadCatalogo },
  { path: 'catalogo/complejo/:id', loadComponent: loadCatalogoComplejo },
  { path: 'reservar/:canchaId', loadComponent: loadReservaCancha },

  // Rutas protegidas (El Layout y sus hijos)
  {
    path: 'dashboard',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
      { path: 'catalogo', loadComponent: loadCatalogo },
      { path: 'catalogo/complejo/:id', loadComponent: loadCatalogoComplejo },
      { path: 'reservar/:canchaId', loadComponent: loadReservaCancha },
      {
        path: 'mis-reservas',
        loadComponent: loadMisReservas,
        canActivate: [roleGuard],
        data: { roles: ['CLIENTE', 'ADMIN_CANCHA', 'SUPERADMIN'] }
      },
      {
        path: 'gestion-reservas',
        loadComponent: loadGestionReservas,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN_CANCHA', 'SUPERADMIN'] }
      },
      {
        path: 'gestion-admins',
        loadComponent: loadGestionAdmins,
        canActivate: [roleGuard],
        data: { roles: ['SUPERADMIN'] }
      },
      {
        path: 'gestion-complejos',
        loadComponent: loadGestionComplejos,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN_CANCHA', 'SUPERADMIN'] }
      },
      {
        path: 'gestion-complejos/:id',
        loadComponent: loadDetalleComplejo,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN_CANCHA', 'SUPERADMIN'] }
      }
    ]
  },

  { path: '', redirectTo: '/catalogo', pathMatch: 'full' }
];
