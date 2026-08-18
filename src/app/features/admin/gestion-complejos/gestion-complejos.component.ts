import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ComplejoService } from '../../../core/services/complejo.service';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
// Importamos el Toggle de Material
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-gestion-complejos',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule,
    MatSnackBarModule, MatIconModule, MatListModule, MatSelectModule, MatSlideToggleModule
  ],
  templateUrl: './gestion-complejos.component.html',
  styleUrl: './gestion-complejos.component.scss'
})
export class GestionComplejosComponent implements OnInit {
  complejoForm: FormGroup;
  complejos: any[] = [];
  ciudades: any[] = [];

  constructor(
    private fb: FormBuilder,
    private complejoService: ComplejoService,
    private snackBar: MatSnackBar
  ) {
    this.complejoForm = this.fb.group({
      ciudadId: ['', [Validators.required]],
      nombre: ['', [Validators.required]],
      direccion: [''],
      telefono: [''],
      horaApertura: ['', [Validators.required]],
      horaCierre: ['', [Validators.required]],
      logoUrl: [''],
      // Creamos un subgrupo visual para las comodidades
      servicios: this.fb.group({
        parqueadero: [false],
        duchas: [false],
        tienda: [false],
        alquilerGuayos: [false],
        salaTV: [false]
      })
    });
  }

  // ... (ngOnInit, cargarCiudades y cargarComplejos se mantienen igual) ...
  ngOnInit(): void {
    this.cargarCiudades();
    this.cargarComplejos();
  }

  cargarCiudades(): void {
    this.complejoService.obtenerCiudades().subscribe({
      next: (response) => this.ciudades = response.data || [],
      error: (err) => console.error('Error al cargar ciudades', err)
    });
  }

  cargarComplejos(): void {
    this.complejoService.obtenerComplejos().subscribe({
      next: (response) => this.complejos = response.data || [],
      error: (err) => console.error('Error al cargar complejos', err)
    });
  }

  onSubmit(): void {
    if (this.complejoForm.valid) {
      // 1. Extraemos los valores del formulario
      const formValues = { ...this.complejoForm.value };

      // 2. Convertimos el subgrupo 'servicios' en el String JSON que pide el Backend
      const metadatosJSON = JSON.stringify(formValues.servicios);

      // 3. Preparamos el objeto exacto que coincida con tu ComplejoRequest de Java
      const requestPayload = {
        ciudadId: formValues.ciudadId,
        nombre: formValues.nombre,
        direccion: formValues.direccion,
        telefono: formValues.telefono,
        horaApertura: formValues.horaApertura,
        horaCierre: formValues.horaCierre,
        logoUrl: formValues.logoUrl,
        metadatos: metadatosJSON // ¡Aquí inyectamos el JSON oculto al usuario!
      };

      this.complejoService.crearComplejo(requestPayload).subscribe({
        next: (response) => {
          this.snackBar.open('Complejo creado exitosamente', 'Cerrar', { duration: 4000 });
          this.complejoForm.reset();
          this.cargarComplejos();
        },
        error: (err) => {
          const errorMessage = err.error?.errors?.[0] || 'Error al crear complejo';
          this.snackBar.open(errorMessage, 'Cerrar', { duration: 4000 });
        }
      });
    }
  }
}
