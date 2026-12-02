import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { ReservaService, ReservaResponse } from '../../../core/services/reserva.service';
import { CanchaService } from '../../../core/services/cancha.service';
import { ComplejoService } from '../../../core/services/complejo.service';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-mis-reservas',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './mis-reservas.component.html',
  styleUrl: './mis-reservas.component.scss'
})
export class MisReservasComponent implements OnInit {
  reservas: ReservaResponse[] = [];
  canchasMap = new Map<number, any>();
  complejosMap = new Map<number, any>();

  cargando: boolean = true;
  cancelandoId: number | null = null;

  constructor(
    private reservaService: ReservaService,
    private canchaService: CanchaService,
    private complejoService: ComplejoService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.cargarReferenciasCatalogo();
    this.cargarMisReservas();
  }

  cargarReferenciasCatalogo(): void {
    this.complejoService.obtenerComplejos().subscribe({
      next: (res) => {
        for (const comp of res?.data || []) {
          if (comp?.id != null) this.complejosMap.set(Number(comp.id), comp);
        }
      },
      error: () => {}
    });

    this.canchaService.obtenerCanchas().subscribe({
      next: (res) => {
        for (const cancha of res?.data || []) {
          if (cancha?.id != null) this.canchasMap.set(Number(cancha.id), cancha);
        }
      },
      error: () => {}
    });
  }

  cargarMisReservas(): void {
    this.cargando = true;
    this.reservaService.obtenerMisReservas().subscribe({
      next: (response) => {
        this.reservas = response?.data || [];
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar mis reservas', err);
        const msg = err.error?.message || 'Error al cargar tus reservas.';
        this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
        this.cargando = false;
      }
    });
  }

  obtenerNombreCancha(reserva: ReservaResponse): string {
    if (reserva.nombreCancha) return reserva.nombreCancha;
    const cancha = this.canchasMap.get(Number(reserva.canchaId));
    return cancha?.nombre || `Cancha #${reserva.canchaId}`;
  }

  obtenerNombreComplejo(reserva: ReservaResponse): string {
    if (reserva.nombreComplejo) return reserva.nombreComplejo;
    const cancha = this.canchasMap.get(Number(reserva.canchaId));
    if (cancha?.complejoNombre) return cancha.complejoNombre;
    if (cancha?.complejoId != null) {
      const comp = this.complejosMap.get(Number(cancha.complejoId));
      return comp?.nombre || '';
    }
    return '';
  }

  puedeCancelar(estado: string): boolean {
    const normalizado = (estado || '').toUpperCase();
    return normalizado !== 'CANCELADA' && normalizado !== 'COMPLETADA' && normalizado !== 'FINALIZADA';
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

  cancelarReserva(reserva: ReservaResponse): void {
    if (!this.puedeCancelar(reserva.estado)) return;

    this.cancelandoId = reserva.id;
    this.reservaService.cancelarReserva(reserva.id).subscribe({
      next: (response) => {
        this.cancelandoId = null;
        this.snackBar.open(
          response?.message || 'Reserva cancelada exitosamente.',
          'Cerrar',
          { duration: 4000 }
        );
        this.cargarMisReservas();
      },
      error: (err) => {
        this.cancelandoId = null;
        const msg =
          err.error?.message ||
          err.error?.errors?.[0] ||
          'No fue posible cancelar la reserva.';
        this.snackBar.open(msg, 'Cerrar', { duration: 4500 });
      }
    });
  }
}
