import {Component, OnInit, ViewChild} from '@angular/core';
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
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import {RouterModule} from "@angular/router";
import {MatExpansionModule, MatExpansionPanel} from "@angular/material/expansion";

@Component({
  selector: 'app-gestion-complejos',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule,
    MatSnackBarModule, MatIconModule, MatListModule, MatSelectModule, MatSlideToggleModule, RouterModule, MatExpansionModule
  ],
  templateUrl: './gestion-complejos.component.html',
  styleUrl: './gestion-complejos.component.scss'
})
export class GestionComplejosComponent implements OnInit {

  // Capturamos el panel desplegable para poder cerrarlo desde el código
  @ViewChild('panelRegistro') panelRegistro!: MatExpansionPanel;

  complejoForm: FormGroup;
  complejos: any[] = [];
  ciudades: any[] = [];
  selectedFile: File | null = null;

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
      servicios: this.fb.group({
        parqueadero: [false],
        duchas: [false],
        tienda: [false],
        alquilerGuayos: [false],
        salaTV: [false]
      })
    });
  }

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

  // Método para capturar el archivo cuando el usuario lo selecciona
  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onSubmit(): void {
    if (this.complejoForm.valid) {
      const formValues = { ...this.complejoForm.value };
      const metadatosJSON = JSON.stringify(formValues.servicios);

      const complejoRequest = {
        ciudadId: formValues.ciudadId,
        nombre: formValues.nombre,
        direccion: formValues.direccion,
        telefono: formValues.telefono,
        horaApertura: formValues.horaApertura,
        horaCierre: formValues.horaCierre,
        metadatos: metadatosJSON
      };

      const formData = new FormData();
      formData.append('complejo', new Blob([JSON.stringify(complejoRequest)], { type: 'application/json' }));

      if (this.selectedFile) {
        formData.append('file', this.selectedFile);
      }

      this.complejoService.crearComplejo(formData).subscribe({
        next: (response) => {
          this.snackBar.open('Complejo creado exitosamente', 'Cerrar', { duration: 4000 });
          this.complejoForm.reset();
          this.selectedFile = null;
          this.cargarComplejos();

          // Cerramos el desplegable automáticamente
          if (this.panelRegistro) {
            this.panelRegistro.close();
          }
        },
        error: (err) => {
          const errorMessage = err.error?.message || 'Error al crear complejo';
          this.snackBar.open(errorMessage, 'Cerrar', { duration: 4000 });
        }
      });
    }
  }
}
