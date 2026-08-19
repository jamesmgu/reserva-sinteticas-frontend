import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ComplejoService } from '../../../core/services/complejo.service';
import { CanchaService } from '../../../core/services/cancha.service';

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

@Component({
  selector: 'app-detalle-complejo',
  standalone: true,
  imports: [
    CommonModule, RouterModule, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatChipsModule,
    MatProgressSpinnerModule, MatDividerModule, MatExpansionModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatListModule,
    MatSlideToggleModule, MatSnackBarModule
  ],
  templateUrl: './detalle-complejo.component.html',
  styleUrl: './detalle-complejo.component.scss'
})
export class DetalleComplejoComponent implements OnInit {
  @ViewChild('panelCancha') panelCancha!: MatExpansionPanel;

  complejoId!: string;
  complejo: any = null;
  servicios: any = {};
  cargando: boolean = true;

  // Datos para las canchas
  canchas: any[] = [];
  canchaForm: FormGroup;
  selectedFileCancha: File | null = null;

  // Mapeamos tu Enum a un arreglo para el select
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
    private snackBar: MatSnackBar
  ) {
    this.canchaForm = this.fb.group({
      nombre: ['', [Validators.required]],
      tipoCancha: ['', [Validators.required]],
      precioBaseHora: ['', [Validators.required, Validators.min(1)]],
      // Metadatos específicos de la cancha
      metadatosCancha: this.fb.group({
        techada: [false],
        iluminacionLed: [false]
      })
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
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
        if (this.complejo.metadatos) {
          try { this.servicios = JSON.parse(this.complejo.metadatos); } catch (e) {}
        }
        this.cargando = false;
      },
      error: () => this.cargando = false
    });
  }

  cargarCanchas(complejoId: string): void {
    this.canchaService.obtenerCanchasPorComplejo(complejoId).subscribe({
      next: (response) => this.canchas = response.data || [],
      error: (err) => console.error('Error al cargar canchas', err)
    });
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFileCancha = file;
    }
  }

  onSubmitCancha(): void {
    if (this.canchaForm.valid) {
      const formValues = { ...this.canchaForm.value };
      const metadatosJSON = JSON.stringify(formValues.metadatosCancha);

      // Armamos el request asegurándonos de inyectar el complejoId
      const canchaRequest = {
        complejoId: Number(this.complejoId),
        nombre: formValues.nombre,
        tipoCancha: formValues.tipoCancha,
        precioBaseHora: formValues.precioBaseHora,
        metadatos: metadatosJSON
      };

      const formData = new FormData();
      formData.append('cancha', new Blob([JSON.stringify(canchaRequest)], { type: 'application/json' }));

      if (this.selectedFileCancha) {
        formData.append('file', this.selectedFileCancha);
      }

      this.canchaService.crearCancha(formData).subscribe({
        next: () => {
          this.snackBar.open('Cancha creada exitosamente', 'Cerrar', { duration: 4000 });
          this.canchaForm.reset();
          this.selectedFileCancha = null;
          this.cargarCanchas(this.complejoId);
          if (this.panelCancha) this.panelCancha.close();
        },
        error: (err) => {
          const errorMessage = err.error?.message || 'Error al crear la cancha';
          this.snackBar.open(errorMessage, 'Cerrar', { duration: 4000 });
        }
      });
    }
  }
}
