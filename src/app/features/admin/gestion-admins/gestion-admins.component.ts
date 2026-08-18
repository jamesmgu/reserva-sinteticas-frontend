import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'app-gestion-admins',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSnackBarModule, MatCheckboxModule
  ],
  templateUrl: './gestion-admins.component.html',
  styleUrl: './gestion-admins.component.scss'
})
export class GestionAdminsComponent {
  adminForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private snackBar: MatSnackBar
  ) {
    this.adminForm = this.fb.group({
      nombre: ['', [Validators.required]],
      apellidos: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      // Al ser creado por el Superadmin, marcamos la aceptación por defecto
      aceptaTratamientoDatos: [true, [Validators.requiredTrue]]
    });
  }

  onSubmit(): void {
    if (this.adminForm.valid) {
      this.adminService.crearAdminCancha(this.adminForm.value).subscribe({
        next: (response) => {
          this.snackBar.open('Administrador de cancha creado exitosamente', 'Cerrar', { duration: 4000 });
          this.adminForm.reset();
          // Restauramos el checkbox a true después de limpiar el formulario
          this.adminForm.patchValue({ aceptaTratamientoDatos: true });
        },
        error: (err) => {
          const errorMessage = err.error?.errors?.[0] || 'Error al crear administrador';
          this.snackBar.open(errorMessage, 'Cerrar', { duration: 4000 });
        }
      });
    }
  }
}
