import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { ComplejoService } from '../../core/services/complejo.service';
import { AuthService } from '../../core/services/auth.service';

import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';

interface ChipServicio {
  label: string;
  icon: string;
}

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatToolbarModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.scss'
})
export class CatalogoComponent implements OnInit {
  complejos: any[] = [];
  ciudades: any[] = [];
  ciudadMapa = new Map<number, string>();

  ciudadSeleccionada: number | null = null;
  textoBusqueda: string = '';
  cargando: boolean = true;

  esVistaDashboard: boolean = false;
  estaAutenticado: boolean = false;

  private readonly servicioLabels: Record<string, ChipServicio> = {
    parqueadero: { label: 'Parqueadero', icon: 'local_parking' },
    duchas: { label: 'Duchas', icon: 'shower' },
    tienda: { label: 'Tienda', icon: 'storefront' },
    alquilerGuayos: { label: 'Alquiler Guayos', icon: 'sports_soccer' },
    salaTV: { label: 'Sala TV', icon: 'tv' }
  };

  constructor(
    private complejoService: ComplejoService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.esVistaDashboard = this.router.url.startsWith('/dashboard');
    this.estaAutenticado = !!this.authService.getToken();
    this.cargarCiudades();
    this.cargarComplejos();
  }

  get baseCatalogoRoute(): string {
    return this.esVistaDashboard ? '/dashboard/catalogo' : '/catalogo';
  }

  cargarCiudades(): void {
    this.complejoService.obtenerCiudades().subscribe({
      next: (response) => {
        this.ciudades = response?.data || [];
        this.ciudadMapa.clear();
        for (const ciudad of this.ciudades) {
          if (ciudad?.id != null) {
            this.ciudadMapa.set(Number(ciudad.id), ciudad.nombre);
          }
        }
      },
      error: (err) => console.error('Error al cargar ciudades', err)
    });
  }

  cargarComplejos(): void {
    this.cargando = true;
    this.complejoService.obtenerComplejos().subscribe({
      next: (response) => {
        const lista = response?.data || [];
        this.complejos = lista.map((item: any) => ({
          ...item,
          serviciosChips: this.extraerServicios(item.metadatos)
        }));
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar complejos', err);
        this.cargando = false;
      }
    });
  }

  get complejosFiltrados(): any[] {
    const busqueda = this.textoBusqueda.trim().toLowerCase();

    return this.complejos.filter((complejo) => {
      const idCiudad = this.obtenerCiudadId(complejo);
      const coincideCiudad =
        this.ciudadSeleccionada === null ||
        Number(idCiudad) === Number(this.ciudadSeleccionada);

      const nombre = (complejo.nombre || '').toLowerCase();
      const direccion = (complejo.direccion || '').toLowerCase();
      const coincideTexto =
        !busqueda || nombre.includes(busqueda) || direccion.includes(busqueda);

      return coincideCiudad && coincideTexto;
    });
  }

  obtenerCiudadId(complejo: any): number | null {
    if (complejo?.ciudadId != null) return Number(complejo.ciudadId);
    if (complejo?.ciudad?.id != null) return Number(complejo.ciudad.id);
    return null;
  }

  obtenerNombreCiudad(complejo: any): string {
    if (complejo?.ciudadNombre) return complejo.ciudadNombre;
    if (complejo?.ciudad?.nombre) return complejo.ciudad.nombre;
    const id = this.obtenerCiudadId(complejo);
    return id != null ? this.ciudadMapa.get(id) || '' : '';
  }

  extraerServicios(metadatos: any): ChipServicio[] {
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
        if (this.servicioLabels[clave]) {
          return this.servicioLabels[clave];
        }
        const label = clave
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (c) => c.toUpperCase());
        return { label, icon: 'check_circle' };
      });
  }

  formatearHora(hora: string | null | undefined): string {
    if (!hora) return '';
    return hora.length >= 5 ? hora.substring(0, 5) : hora;
  }

  limpiarFiltros(): void {
    this.ciudadSeleccionada = null;
    this.textoBusqueda = '';
  }

  get tieneFiltrosActivos(): boolean {
    return this.ciudadSeleccionada !== null || this.textoBusqueda.trim().length > 0;
  }
}
