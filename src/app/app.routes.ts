import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { LayoutComponent } from './features/layout/layout.component';
import { authGuard } from './core/guards/auth.guard';
import {RegistroComponent} from "./features/auth/registro/registro.component";
import {GestionAdminsComponent} from "./features/admin/gestion-admins/gestion-admins.component";
import {GestionComplejosComponent} from "./features/admin/gestion-complejos/gestion-complejos.component";
import {DetalleComplejoComponent} from "./features/admin/detalle-complejo/detalle-complejo.component";

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },

  // Rutas protegidas (El Layout y sus hijos)
  {
    path: 'dashboard',
    component: LayoutComponent,
    canActivate: [authGuard], // ¡Protegido!
    children: [
      // Aquí adentro pondremos { path: 'canchas', component: CanchasComponent } en el siguiente paso
      { path: 'gestion-admins', component: GestionAdminsComponent },
      { path: 'gestion-complejos', component: GestionComplejosComponent },
      { path: 'gestion-complejos/:id', component: DetalleComplejoComponent }
    ]
  },

  { path: '', redirectTo: '/login', pathMatch: 'full' }
];
