import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

// Importaciones de Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  loginForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar // Para mostrar notificaciones flotantes
  ) {
    // Definimos las reglas del formulario
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          // Si todo va bien, guardamos el token
          this.authService.saveToken(response.data.token);
          this.snackBar.open(response.message, 'Cerrar', { duration: 3000 });
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          if (returnUrl) {
            const targetUrl =
              returnUrl.startsWith('/reservar/') || returnUrl.startsWith('/catalogo')
                ? `/dashboard${returnUrl}`
                : returnUrl;
            this.router.navigateByUrl(targetUrl);
          } else {
            this.router.navigate(['/dashboard']);
          }
        },
        error: (err) => {
          // Extraemos el error de nuestro BodyResponseConfig del backend
          const errorMessage = err.error?.errors?.[0] || 'Error al iniciar sesión';
          this.snackBar.open(errorMessage, 'Cerrar', { duration: 4000 });
        }
      });
    }
  }
}
