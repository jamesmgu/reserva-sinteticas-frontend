import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import { ComplejoService } from '../../../core/services/complejo.service';
import { CanchaService } from '../../../core/services/cancha.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule, MatExpansionPanel } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatListModule } from '@angular/material/list';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-detalle-complejo',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatListModule,
    MatSlideToggleModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './detalle-complejo.component.html',
  styleUrl: './detalle-complejo.component.scss'
})
export class DetalleComplejoComponent implements OnInit {
  @ViewChild('panelCancha') panelCancha!: MatExpansionPanel;
  @ViewChild('fileInputCancha') fileInputCancha!: ElementRef<HTMLInputElement>;

  complejoId!: string;
  complejo: any = null;
  servicios: any = {};
  cargando: boolean = true;

  // Datos para las canchas
  canchas: any[] = [];
  canchaForm: FormGroup;
  selectedFileCancha: File | null = null;
  editandoCanchaId: number | null = null;
  fotoActualCanchaUrl: string | null = null;

  tiposCancha = [
    { value: 'FUTBOL_5', label: 'Fútbol 5' },
    { value: 'FUTBOL_6', label: 'Fútbol 6' },
    { value: 'FUTBOL_7', label: 'Fútbol 7' },
    { value: 'FUTBOL_8', label: 'Fútbol 8' },
    { value: 'FUTBOL_9', label: 'Fútbol 9' },
    { value: 'FUTBOL_11', label: 'Fútbol 11' }
  ];

  constructor(
    private route: ActivatedRoute,
    private complejoService: ComplejoService,
    private canchaService: CanchaService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.canchaForm = this.fb.group({
      nombre: ['', [Validators.required]],
      tipoCancha: ['', [Validators.required]],
      precioBaseHora: ['', [Validators.required, Validators.min(1)]],
      metadatosCancha: this.fb.group({
        techada: [false],
        iluminacionLed: [false]
      })
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.complejoId = id;
        this.cargarDetalle(id);
        this.cargarCanchas(id);
      }
    });
  }

  cargarDetalle(id: string): void {
    this.complejoService.obtenerComplejoPorId(id).subscribe({
      next: (response) => {
        this.complejo = response.data;
        if (this.complejo?.metadatos) {
          this.servicios = this.parsearMetadatos(this.complejo.metadatos);
        }
        this.cargando = false;
      },
      error: () => (this.cargando = false)
    });
  }

  cargarCanchas(complejoId: string): void {
    this.canchaService.obtenerCanchasPorComplejo(complejoId).subscribe({
      next: (response) => (this.canchas = response.data || []),
      error: (err) => console.error('Error al cargar canchas', err)
    });
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFileCancha = file;
    }
  }

  iniciarEdicionCancha(cancha: any): void {
    this.editandoCanchaId = Number(cancha.id);
    this.fotoActualCanchaUrl = cancha.fotoUrl || null;
    this.selectedFileCancha = null;
    if (this.fileInputCancha?.nativeElement) {
      this.fileInputCancha.nativeElement.value = '';
    }

    const meta = this.parsearMetadatos(cancha.metadatos);
    this.canchaForm.patchValue({
      nombre: cancha.nombre || '',
      tipoCancha: cancha.tipoCancha || '',
      precioBaseHora: cancha.precioBaseHora ?? '',
      metadatosCancha: {
        techada: Boolean(meta['techada']),
        iluminacionLed: Boolean(meta['iluminacionLed'])
      }
    });

    if (this.panelCancha) {
      this.panelCancha.open();
    }
  }

  cancelarEdicionCancha(): void {
    this.editandoCanchaId = null;
    this.fotoActualCanchaUrl = null;
    this.selectedFileCancha = null;
    if (this.fileInputCancha?.nativeElement) {
      this.fileInputCancha.nativeElement.value = '';
    }
    this.canchaForm.reset({
      nombre: '',
      tipoCancha: '',
      precioBaseHora: '',
      metadatosCancha: {
        techada: false,
        iluminacionLed: false
      }
    });
    if (this.panelCancha) {
      this.panelCancha.close();
    }
  }

  confirmarEliminacionCancha(cancha: any): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        titulo: 'Eliminar Cancha',
        mensaje: `¿Estás seguro de eliminar la cancha "${cancha.nombre}"? Esta acción no se puede deshacer.`,
        textoConfirmar: 'Eliminar',
        textoCancelar: 'Cancelar',
        colorConfirmar: 'warn'
      }
    });

    dialogRef.afterClosed().subscribe((confirmado) => {
      if (confirmado) {
        this.eliminarCancha(cancha.id);
      }
    });
  }

  private eliminarCancha(id: number): void {
    this.canchaService.eliminarCancha(id).subscribe({
      next: (response) => {
        if (this.editandoCanchaId === Number(id)) {
          this.cancelarEdicionCancha();
        }
        this.snackBar.open(
          response?.message || 'Cancha eliminada exitosamente',
          'Cerrar',
          { duration: 4000 }
        );
        this.cargarCanchas(this.complejoId);
      },
      error: (err) => {
        const errorMessage =
          err.error?.message || err.error?.errors?.[0] || 'Error al eliminar la cancha';
        this.snackBar.open(errorMessage, 'Cerrar', { duration: 4000 });
      }
    });
  }

  onSubmitCancha(): void {
    if (this.canchaForm.valid) {
      const formValues = { ...this.canchaForm.value };
      const metadatosJSON = JSON.stringify(formValues.metadatosCancha);

      const canchaRequest = {
        complejoId: Number(this.complejoId),
        nombre: formValues.nombre,
        tipoCancha: formValues.tipoCancha,
        precioBaseHora: formValues.precioBaseHora,
        metadatos: metadatosJSON
      };

      const formData = new FormData();
      formData.append(
        'cancha',
        new Blob([JSON.stringify(canchaRequest)], { type: 'application/json' })
      );

      if (this.selectedFileCancha) {
        formData.append('file', this.selectedFileCancha);
      }

      const esEdicion = this.editandoCanchaId !== null;
      const peticion$ = esEdicion
        ? this.canchaService.actualizarCancha(this.editandoCanchaId!, formData)
        : this.canchaService.crearCancha(formData);

      peticion$.subscribe({
        next: (response) => {
          this.snackBar.open(
            response?.message || (esEdicion ? 'Cancha actualizada exitosamente' : 'Cancha creada exitosamente'),
            'Cerrar',
            { duration: 4000 }
          );
          this.cancelarEdicionCancha();
          this.cargarCanchas(this.complejoId);
        },
        error: (err) => {
          const errorMessage =
            err.error?.message ||
            err.error?.errors?.[0] ||
            (esEdicion ? 'Error al actualizar la cancha' : 'Error al crear la cancha');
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
}
