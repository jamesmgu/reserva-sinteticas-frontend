import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { ComplejoService } from '../../../core/services/complejo.service';
import { CanchaService } from '../../../core/services/cancha.service';
import { AuthService } from '../../../core/services/auth.service';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';

interface ChipItem {
  label: string;
  icon: string;
}

@Component({
  selector: 'app-catalogo-complejo',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  templateUrl: './catalogo-complejo.component.html',
  styleUrl: './catalogo-complejo.component.scss'
})
export class CatalogoComplejoComponent implements OnInit {
  complejoId!: string;
  complejo: any = null;
  serviciosComplejo: ChipItem[] = [];
  canchas: any[] = [];

  cargandoComplejo: boolean = true;
  cargandoCanchas: boolean = true;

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
    parqueadero: { label: 'Parqueadero', icon: 'local_parking' },
    duchas: { label: 'Duchas', icon: 'shower' },
    tienda: { label: 'Tienda', icon: 'storefront' },
    alquilerGuayos: { label: 'Alquiler Guayos', icon: 'sports_soccer' },
    salaTV: { label: 'Sala TV', icon: 'tv' },
    techada: { label: 'Techada', icon: 'roofing' },
    iluminacionLed: { label: 'Iluminación LED', icon: 'lightbulb' }
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private complejoService: ComplejoService,
    private canchaService: CanchaService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.esVistaDashboard = this.router.url.startsWith('/dashboard');
    this.estaAutenticado = !!this.authService.getToken();

    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.complejoId = id;
        this.cargarComplejo(id);
        this.cargarCanchas(id);
      }
    });
  }

  get baseCatalogoRoute(): string {
    return this.esVistaDashboard ? '/dashboard/catalogo' : '/catalogo';
  }

  get baseReservaRoute(): string {
    return this.esVistaDashboard ? '/dashboard/reservar' : '/reservar';
  }

  cargarComplejo(id: string): void {
    this.cargandoComplejo = true;
    this.complejoService.obtenerComplejoPorId(id).subscribe({
      next: (response) => {
        this.complejo = response?.data || null;
        this.serviciosComplejo = this.extraerChips(this.complejo?.metadatos);
        this.cargandoComplejo = false;
      },
      error: (err) => {
        console.error('Error al cargar el complejo', err);
        this.cargandoComplejo = false;
      }
    });
  }

  cargarCanchas(complejoId: string): void {
    this.cargandoCanchas = true;
    this.canchaService.obtenerCanchasPorComplejo(complejoId).subscribe({
      next: (response) => {
        const lista = response?.data || [];
        this.canchas = lista.map((cancha: any) => ({
          ...cancha,
          metadatosChips: this.extraerChips(cancha.metadatos)
        }));
        this.cargandoCanchas = false;
      },
      error: (err) => {
        console.error('Error al cargar canchas', err);
        this.cargandoCanchas = false;
      }
    });
  }

  extraerChips(metadatos: any): ChipItem[] {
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

  formatearTipoCancha(tipo: string): string {
    return this.tiposCanchaLabels[tipo] || tipo;
  }

  formatearHora(hora: string | null | undefined): string {
    if (!hora) return '';
    return hora.length >= 5 ? hora.substring(0, 5) : hora;
  }
}
