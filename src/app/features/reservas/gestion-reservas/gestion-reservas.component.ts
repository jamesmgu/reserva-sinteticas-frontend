import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ComplejoService } from '../../../core/services/complejo.service';
import { CanchaService } from '../../../core/services/cancha.service';
import { ReservaService, ReservaResponse } from '../../../core/services/reserva.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

type EstadoDestino = 'CONFIRMADA' | 'COMPLETADA' | 'CANCELADA';

@Component({
  selector: 'app-gestion-reservas',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './gestion-reservas.component.html',
  styleUrl: './gestion-reservas.component.scss'
})
export class GestionReservasComponent implements OnInit {
  complejos: any[] = [];
  canchas: any[] = [];
  canchasMap = new Map<number, any>();
  reservas: ReservaResponse[] = [];

  complejoSeleccionadoId: number | null = null;
  canchaSeleccionadaId: number | null = null;
  fechaSeleccionada: Date | null = null;

  cargandoComplejos: boolean = true;
  cargandoReservas: boolean = false;
  procesandoId: number | null = null;

  constructor(
    private complejoService: ComplejoService,
    private canchaService: CanchaService,
    private reservaService: ReservaService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.cargarMisComplejos();
  }

  cargarMisComplejos(): void {
    this.cargandoComplejos = true;
    this.complejoService.obtenerMisComplejos().subscribe({
      next: (response) => {
        this.complejos = response?.data || [];
        this.cargandoComplejos = false;

        if (this.complejos.length > 0) {
          this.complejoSeleccionadoId = Number(this.complejos[0].id);
          this.onComplejoChange();
        }
      },
      error: (err) => {
        console.error('Error al cargar complejos', err);
        const msg = err.error?.message || 'No fue posible cargar tus complejos.';
        this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
        this.cargandoComplejos = false;
      }
    });
  }

  onComplejoChange(): void {
    this.canchaSeleccionadaId = null;
    this.canchas = [];
    this.canchasMap.clear();
    this.reservas = [];

    if (!this.complejoSeleccionadoId) return;

    this.canchaService.obtenerCanchasPorComplejo(this.complejoSeleccionadoId).subscribe({
      next: (response) => {
        this.canchas = response?.data || [];
        for (const cancha of this.canchas) {
          if (cancha?.id != null) {
            this.canchasMap.set(Number(cancha.id), cancha);
          }
        }
      },
      error: (err) => console.error('Error al cargar canchas del complejo', err)
    });

    this.cargarReservas();
  }

  onCanchaChange(): void {
    this.cargarReservas();
  }

  onFechaChange(nuevaFecha: Date | null): void {
    this.fechaSeleccionada = nuevaFecha;
    this.cargarReservas();
  }

  limpiarFecha(): void {
    this.fechaSeleccionada = null;
    this.cargarReservas();
  }

  cargarReservas(): void {
    if (!this.complejoSeleccionadoId && !this.canchaSeleccionadaId) return;

    this.cargandoReservas = true;
    const fechaISO = this.fechaSeleccionada
      ? this.formatearFechaISO(this.fechaSeleccionada)
      : undefined;

    const request$ = this.canchaSeleccionadaId
      ? this.reservaService.obtenerReservasPorCancha(this.canchaSeleccionadaId, fechaISO)
      : this.reservaService.obtenerReservasPorComplejo(this.complejoSeleccionadoId!, fechaISO);

    request$.subscribe({
      next: (response) => {
        this.reservas = response?.data || [];
        this.cargandoReservas = false;
      },
      error: (err) => {
        console.error('Error al cargar reservas', err);
        const msg =
          err.error?.message ||
          err.error?.errors?.[0] ||
          'Error al consultar las reservas.';
        this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
        this.reservas = [];
        this.cargandoReservas = false;
      }
    });
  }

  obtenerNombreCancha(reserva: ReservaResponse): string {
    if (reserva.nombreCancha) return reserva.nombreCancha;
    const cancha = this.canchasMap.get(Number(reserva.canchaId));
    return cancha?.nombre || `Cancha #${reserva.canchaId}`;
  }

  esEstado(reserva: ReservaResponse, estado: string): boolean {
    return (reserva.estado || '').toUpperCase() === estado;
  }

  obtenerClaseEstado(estado: string): string {
    const normalizado = (estado || '').toUpperCase();
    if (normalizado === 'CANCELADA') return 'chip-cancelada';
    if (normalizado === 'PENDIENTE') return 'chip-pendiente';
    if (normalizado === 'COMPLETADA') return 'chip-completada';
    return 'chip-confirmada';
  }

  formatearHora(hora: string | null | undefined): string {
    if (!hora) return '';
    return hora.length >= 5 ? hora.substring(0, 5) : hora;
  }

  formatearFechaISO(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  solicitarCambioEstado(reserva: ReservaResponse, nuevoEstado: EstadoDestino): void {
    const configPorEstado: Record<
      EstadoDestino,
      { titulo: string; mensaje: string; textoConfirmar: string; colorConfirmar: 'primary' | 'warn' }
    > = {
      CONFIRMADA: {
        titulo: 'Confirmar Reserva',
        mensaje: `¿Deseas confirmar la reserva #${reserva.id} de ${this.obtenerNombreCancha(reserva)} (${reserva.fechaReserva}, ${this.formatearHora(reserva.horaInicio)} - ${this.formatearHora(reserva.horaFin)})?`,
        textoConfirmar: 'Confirmar',
        colorConfirmar: 'primary'
      },
      COMPLETADA: {
        titulo: 'Completar Reserva',
        mensaje: `¿Deseas marcar como completada la reserva #${reserva.id} de ${this.obtenerNombreCancha(reserva)}? Esta acción finalizará el turno.`,
        textoConfirmar: 'Completar',
        colorConfirmar: 'primary'
      },
      CANCELADA: {
        titulo: 'Cancelar Reserva',
        mensaje: `¿Estás seguro de cancelar la reserva #${reserva.id} de ${this.obtenerNombreCancha(reserva)}? La franja horaria quedará libre nuevamente.`,
        textoConfirmar: 'Cancelar Reserva',
        colorConfirmar: 'warn'
      }
    };

    const config = configPorEstado[nuevoEstado];
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: config.titulo,
        mensaje: config.mensaje,
        textoConfirmar: config.textoConfirmar,
        textoCancelar: 'Volver',
        colorConfirmar: config.colorConfirmar
      }
    });

    dialogRef.afterClosed().subscribe((confirmado) => {
      if (confirmado) {
        this.ejecutarCambioEstado(reserva.id, nuevoEstado);
      }
    });
  }

  private ejecutarCambioEstado(reservaId: number, nuevoEstado: EstadoDestino): void {
    this.procesandoId = reservaId;
    this.reservaService.cambiarEstadoReserva(reservaId, nuevoEstado).subscribe({
      next: (response) => {
        this.procesandoId = null;
        this.snackBar.open(
          response?.message || `Reserva actualizada a ${nuevoEstado}.`,
          'Cerrar',
          { duration: 4000 }
        );
        this.cargarReservas();
      },
      error: (err) => {
        this.procesandoId = null;
        const detalles =
          Array.isArray(err.error?.errors) && err.error.errors.length > 0
            ? err.error.errors.join(' · ')
            : null;

        if (err.status === 403) {
          const msg =
            err.error?.message ||
            detalles ||
            'No tienes permisos para modificar el estado de esta reserva.';
          this.snackBar.open(msg, 'Cerrar', { duration: 4500 });
          return;
        }

        if (err.status === 400) {
          const msg =
            detalles ||
            err.error?.message ||
            'Transición de estado inválida para esta reserva.';
          this.snackBar.open(msg, 'Cerrar', { duration: 4500 });
          return;
        }

        const msg =
          err.error?.message ||
          detalles ||
          'No fue posible actualizar el estado de la reserva.';
        this.snackBar.open(msg, 'Cerrar', { duration: 4500 });
      }
    });
  }
}
