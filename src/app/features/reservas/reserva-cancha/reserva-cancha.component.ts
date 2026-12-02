import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import {
  ReservaService,
  DisponibilidadResponse,
  FranjaHoraria,
  CrearReservaRequest
} from '../../../core/services/reserva.service';
import { CanchaService } from '../../../core/services/cancha.service';
import { AuthService } from '../../../core/services/auth.service';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

interface ChipItem {
  label: string;
  icon: string;
}

@Component({
  selector: 'app-reserva-cancha',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatToolbarModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './reserva-cancha.component.html',
  styleUrl: './reserva-cancha.component.scss'
})
export class ReservaCanchaComponent implements OnInit {
  canchaId!: number;
  cancha: any = null;
  canchaChips: ChipItem[] = [];

  disponibilidad: DisponibilidadResponse | null = null;
  minDate: Date;
  fechaSeleccionada: Date;

  selectedIndices: number[] = [];

  cargandoCancha: boolean = true;
  cargandoDisponibilidad: boolean = true;
  enviandoReserva: boolean = false;
  errorDisponibilidad: string | null = null;

  esVistaDashboard: boolean = false;
  estaAutenticado: boolean = false;

  private readonly tiposCanchaLabels: Record<string, string> = {
    FUTBOL_5: 'Fútbol 5',
    FUTBOL_6: 'Fútbol 6',
    FUTBOL_7: 'Fútbol 7',
    FUTBOL_8: 'Fútbol 8',
    FUTBOL_9: 'Fútbol 9',
    FUTBOL_11: 'Fútbol 11'
  };

  private readonly metadatosLabels: Record<string, ChipItem> = {
    techada: { label: 'Techada', icon: 'roofing' },
    iluminacionLed: { label: 'Iluminación LED', icon: 'lightbulb' }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reservaService: ReservaService,
    private canchaService: CanchaService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    this.minDate = hoy;
    this.fechaSeleccionada = new Date(hoy);
  }

  ngOnInit(): void {
    this.esVistaDashboard = this.router.url.startsWith('/dashboard');
    this.estaAutenticado = !!this.authService.getToken();

    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('canchaId');
      if (idParam) {
        this.canchaId = Number(idParam);
        this.cargarCancha();
        this.cargarDisponibilidad();
      }
    });
  }

  get baseCatalogoRoute(): string {
    return this.esVistaDashboard ? '/dashboard/catalogo' : '/catalogo';
  }

  get backRoute(): any[] {
    const complejoId = this.disponibilidad?.complejoId || this.cancha?.complejoId;
    if (complejoId) {
      return [this.baseCatalogoRoute, 'complejo', complejoId];
    }
    return [this.baseCatalogoRoute];
  }

  cargarCancha(): void {
    this.cargandoCancha = true;
    this.canchaService.obtenerCanchaPorId(this.canchaId).subscribe({
      next: (response) => {
        this.cancha = response?.data || null;
        this.canchaChips = this.extraerChips(this.cancha?.metadatos);
        this.cargandoCancha = false;
      },
      error: (err) => {
        console.error('Error al cargar la cancha', err);
        this.cargandoCancha = false;
      }
    });
  }

  cargarDisponibilidad(): void {
    if (!this.canchaId || !this.fechaSeleccionada) return;

    this.cargandoDisponibilidad = true;
    this.errorDisponibilidad = null;
    this.selectedIndices = [];

    const fechaISO = this.formatearFechaISO(this.fechaSeleccionada);
    this.reservaService.obtenerDisponibilidad(this.canchaId, fechaISO).subscribe({
      next: (response) => {
        this.disponibilidad = response?.data || null;
        this.cargandoDisponibilidad = false;
      },
      error: (err) => {
        console.error('Error al cargar disponibilidad', err);
        this.disponibilidad = null;
        this.errorDisponibilidad =
          err.error?.message ||
          err.error?.errors?.[0] ||
          'No fue posible consultar la disponibilidad para esta fecha.';
        this.cargandoDisponibilidad = false;
      }
    });
  }

  onFechaChange(nuevaFecha: Date | null): void {
    if (!nuevaFecha) return;
    this.fechaSeleccionada = nuevaFecha;
    this.cargarDisponibilidad();
  }

  toggleFranja(index: number): void {
    const franjas = this.disponibilidad?.franjas || [];
    const franja = franjas[index];
    if (!franja || !franja.disponible) return;

    if (this.selectedIndices.length === 0) {
      this.selectedIndices = [index];
      return;
    }

    const first = this.selectedIndices[0];
    const last = this.selectedIndices[this.selectedIndices.length - 1];

    if (this.selectedIndices.includes(index)) {
      if (this.selectedIndices.length === 1) {
        this.selectedIndices = [];
      } else if (index === first) {
        this.selectedIndices = this.selectedIndices.slice(1);
      } else if (index === last) {
        this.selectedIndices = this.selectedIndices.slice(0, -1);
      } else {
        this.selectedIndices = [index];
      }
      return;
    }

    const start = Math.min(first, index);
    const end = Math.max(last, index);

    let rangoValido = true;
    const nuevoRango: number[] = [];
    for (let i = start; i <= end; i++) {
      if (!franjas[i]?.disponible) {
        rangoValido = false;
        break;
      }
      if (i > start && this.normalizarHora(franjas[i - 1].horaFin) !== this.normalizarHora(franjas[i].horaInicio)) {
        rangoValido = false;
        break;
      }
      nuevoRango.push(i);
    }

    if (rangoValido) {
      this.selectedIndices = nuevoRango;
    } else {
      this.selectedIndices = [index];
      this.snackBar.open(
        'Solo puedes seleccionar horas consecutivas disponibles. Se inició una nueva selección.',
        'Cerrar',
        { duration: 3000 }
      );
    }
  }

  estaSeleccionada(index: number): boolean {
    return this.selectedIndices.includes(index);
  }

  limpiarSeleccion(): void {
    this.selectedIndices = [];
  }

  get franjasSeleccionadas(): FranjaHoraria[] {
    const franjas = this.disponibilidad?.franjas || [];
    return this.selectedIndices.map((idx) => franjas[idx]).filter(Boolean);
  }

  get horaInicioSeleccionada(): string {
    const sel = this.franjasSeleccionadas;
    return sel.length > 0 ? sel[0].horaInicio : '';
  }

  get horaFinSeleccionada(): string {
    const sel = this.franjasSeleccionadas;
    return sel.length > 0 ? sel[sel.length - 1].horaFin : '';
  }

  get totalCalculado(): number {
    return this.franjasSeleccionadas.reduce(
      (acum, franja) => acum + Number(franja.precioHora || 0),
      0
    );
  }

  confirmarReserva(): void {
    if (this.selectedIndices.length === 0) return;

    if (!this.authService.getToken()) {
      this.snackBar.open('Inicia sesión para confirmar tu reserva.', 'Cerrar', { duration: 3500 });
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    const payload: CrearReservaRequest = {
      canchaId: this.canchaId,
      fechaReserva: this.formatearFechaISO(this.fechaSeleccionada),
      horaInicio: this.normalizarHora(this.horaInicioSeleccionada),
      horaFin: this.normalizarHora(this.horaFinSeleccionada)
    };

    this.enviandoReserva = true;
    this.reservaService.crearReserva(payload).subscribe({
      next: (response) => {
        this.enviandoReserva = false;
        this.snackBar.open(
          response?.message || '¡Reserva confirmada exitosamente!',
          'Cerrar',
          { duration: 4500 }
        );
        this.cargarDisponibilidad();
      },
      error: (err) => {
        this.enviandoReserva = false;

        if (err.status === 401) {
          this.snackBar.open('Tu sesión expiró. Inicia sesión nuevamente.', 'Cerrar', { duration: 4000 });
          this.router.navigate(['/login'], {
            queryParams: { returnUrl: this.router.url }
          });
          return;
        }

        const detalles = Array.isArray(err.error?.errors) && err.error.errors.length > 0
          ? err.error.errors.join(' · ')
          : null;

        if (err.status === 409) {
          const msg = err.error?.message || detalles || 'El horario seleccionado ya fue reservado.';
          this.snackBar.open(msg, 'Cerrar', { duration: 5000 });
          this.cargarDisponibilidad();
          return;
        }

        if (err.status === 400) {
          const msg = detalles || err.error?.message || 'Datos de reserva inválidos.';
          this.snackBar.open(msg, 'Cerrar', { duration: 5000 });
          return;
        }

        const msg = err.error?.message || detalles || 'Error al confirmar la reserva.';
        this.snackBar.open(msg, 'Cerrar', { duration: 4500 });
      }
    });
  }

  formatearFechaISO(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  normalizarHora(hora: string): string {
    if (!hora) return '';
    return hora.length === 5 ? `${hora}:00` : hora;
  }

  formatearHoraCorta(hora: string | null | undefined): string {
    if (!hora) return '';
    return hora.length >= 5 ? hora.substring(0, 5) : hora;
  }

  formatearTipoCancha(tipo: string | null | undefined): string {
    if (!tipo) return '';
    return this.tiposCanchaLabels[tipo] || tipo;
  }

  private extraerChips(metadatos: any): ChipItem[] {
    if (!metadatos) return [];
    let parsed: Record<string, any> = {};

    if (typeof metadatos === 'string') {
      try {
        parsed = JSON.parse(metadatos);
      } catch {
        return [];
      }
    } else if (typeof metadatos === 'object') {
      parsed = metadatos;
    }

    return Object.entries(parsed)
      .filter(([, activo]) => Boolean(activo))
      .map(([clave]) => {
        if (this.metadatosLabels[clave]) {
          return this.metadatosLabels[clave];
        }
        const label = clave
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (c) => c.toUpperCase());
        return { label, icon: 'check_circle' };
      });
  }
}
