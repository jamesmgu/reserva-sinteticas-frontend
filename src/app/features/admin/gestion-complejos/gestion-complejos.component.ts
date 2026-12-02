import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ComplejoService } from '../../../core/services/complejo.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatExpansionModule, MatExpansionPanel } from '@angular/material/expansion';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-gestion-complejos',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatIconModule,
    MatListModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatExpansionModule,
    MatDialogModule
  ],
  templateUrl: './gestion-complejos.component.html',
  styleUrl: './gestion-complejos.component.scss'
})
export class GestionComplejosComponent implements OnInit {
  @ViewChild('panelRegistro') panelRegistro!: MatExpansionPanel;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  complejoForm: FormGroup;
  complejos: any[] = [];
  ciudades: any[] = [];
  selectedFile: File | null = null;

  editandoComplejoId: number | null = null;
  logoActualUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private complejoService: ComplejoService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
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
      next: (response) => (this.ciudades = response.data || []),
      error: (err) => console.error('Error al cargar ciudades', err)
    });
  }

  cargarComplejos(): void {
    this.complejoService.obtenerMisComplejos().subscribe({
      next: (response) => (this.complejos = response.data || []),
      error: (err) => console.error('Error al cargar complejos', err)
    });
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  iniciarEdicion(complejo: any): void {
    this.editandoComplejoId = Number(complejo.id);
    this.logoActualUrl = complejo.logoUrl || null;
    this.selectedFile = null;
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }

    const servicios = this.parsearMetadatos(complejo.metadatos);
    const ciudadId = complejo.ciudadId ?? complejo.ciudad?.id ?? '';

    this.complejoForm.patchValue({
      ciudadId,
      nombre: complejo.nombre || '',
      direccion: complejo.direccion || '',
      telefono: complejo.telefono || '',
      horaApertura: this.normalizarHoraParaInput(complejo.horaApertura),
      horaCierre: this.normalizarHoraParaInput(complejo.horaCierre),
      servicios: {
        parqueadero: Boolean(servicios['parqueadero']),
        duchas: Boolean(servicios['duchas']),
        tienda: Boolean(servicios['tienda']),
        alquilerGuayos: Boolean(servicios['alquilerGuayos']),
        salaTV: Boolean(servicios['salaTV'])
      }
    });

    if (this.panelRegistro) {
      this.panelRegistro.open();
    }
  }

  cancelarEdicion(): void {
    this.editandoComplejoId = null;
    this.logoActualUrl = null;
    this.selectedFile = null;
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
    this.complejoForm.reset({
      ciudadId: '',
      nombre: '',
      direccion: '',
      telefono: '',
      horaApertura: '',
      horaCierre: '',
      servicios: {
        parqueadero: false,
        duchas: false,
        tienda: false,
        alquilerGuayos: false,
        salaTV: false
      }
    });
    if (this.panelRegistro) {
      this.panelRegistro.close();
    }
  }

  confirmarEliminacion(complejo: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        titulo: 'Eliminar Complejo',
        mensaje: `¿Estás seguro de eliminar el complejo "${complejo.nombre}"? Esta acción no se puede deshacer.`,
        textoConfirmar: 'Eliminar',
        textoCancelar: 'Cancelar',
        colorConfirmar: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe((confirmado) => {
      if (confirmado) {
        this.eliminarComplejo(complejo.id);
      }
    });
  }

  private eliminarComplejo(id: number): void {
    this.complejoService.eliminarComplejo(id).subscribe({
      next: (response) => {
        if (this.editandoComplejoId === Number(id)) {
          this.cancelarEdicion();
        }
        this.snackBar.open(
          response?.message || 'Complejo eliminado exitosamente',
          'Cerrar',
          { duration: 4000 }
        );
        this.cargarComplejos();
      },
      error: (err) => {
        const errorMessage =
          err.error?.message || err.error?.errors?.[0] || 'Error al eliminar complejo';
        this.snackBar.open(errorMessage, 'Cerrar', { duration: 4000 });
      }
    });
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
      formData.append(
        'complejo',
        new Blob([JSON.stringify(complejoRequest)], { type: 'application/json' })
      );

      if (this.selectedFile) {
        formData.append('file', this.selectedFile);
      }

      const esEdicion = this.editandoComplejoId !== null;
      const peticion$ = esEdicion
        ? this.complejoService.actualizarComplejo(this.editandoComplejoId!, formData)
        : this.complejoService.crearComplejo(formData);

      peticion$.subscribe({
        next: (response) => {
          this.snackBar.open(
            response?.message || (esEdicion ? 'Complejo actualizado exitosamente' : 'Complejo creado exitosamente'),
            'Cerrar',
            { duration: 4000 }
          );
          this.cancelarEdicion();
          this.cargarComplejos();
        },
        error: (err) => {
          const errorMessage =
            err.error?.message ||
            err.error?.errors?.[0] ||
            (esEdicion ? 'Error al actualizar complejo' : 'Error al crear complejo');
          this.snackBar.open(errorMessage, 'Cerrar', { duration: 4000 });
        }
      });
    }
  }

  private parsearMetadatos(metadatos: any): Record<string, any> {
    if (!metadatos) return {};
    if (typeof metadatos === 'string') {
      try {
        return JSON.parse(metadatos);
      } catch {
        return {};
      }
    }
    return typeof metadatos === 'object' ? metadatos : {};
  }

  private normalizarHoraParaInput(hora: string | null | undefined): string {
    if (!hora) return '';
    return hora.length >= 5 ? hora.substring(0, 5) : hora;
  }
}
