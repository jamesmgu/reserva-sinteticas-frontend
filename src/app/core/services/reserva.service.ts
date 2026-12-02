import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> {
  data: T;
  message: string;
}

export interface FranjaHoraria {
  horaInicio: string;
  horaFin: string;
  disponible: boolean;
  precioHora: number;
}

export interface DisponibilidadResponse {
  canchaId: number;
  nombreCancha: string;
  complejoId: number;
  nombreComplejo: string;
  fecha: string;
  horaApertura: string;
  horaCierre: string;
  precioBaseHora: number;
  franjas: FranjaHoraria[];
}

export interface CrearReservaRequest {
  canchaId: number;
  fechaReserva: string;
  horaInicio: string;
  horaFin: string;
}

export interface ReservaResponse {
  id: number;
  canchaId: number;
  usuarioId: number;
  fechaReserva: string;
  horaInicio: string;
  horaFin: string;
  estado: string;
  precioFinal: number;
  nombreCancha?: string;
  nombreComplejo?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // 1. Consultar disponibilidad de una cancha para una fecha (YYYY-MM-DD) - Público
  obtenerDisponibilidad(canchaId: number | string, fecha: string): Observable<ApiResponse<DisponibilidadResponse>> {
    return this.http.get<ApiResponse<DisponibilidadResponse>>(
      `${this.apiUrl}/reservas/disponibilidad/cancha/${canchaId}/fecha/${fecha}`
    );
  }

  // 2. Crear una reserva - Autenticado (el backend extrae el usuarioId del JWT)
  crearReserva(reserva: CrearReservaRequest): Observable<ApiResponse<ReservaResponse>> {
    return this.http.post<ApiResponse<ReservaResponse>>(`${this.apiUrl}/reservas`, reserva);
  }

  // 3. Listar reservas del usuario autenticado
  obtenerMisReservas(): Observable<ApiResponse<ReservaResponse[]>> {
    return this.http.get<ApiResponse<ReservaResponse[]>>(`${this.apiUrl}/reservas/mis-reservas`);
  }

  // 4. Cancelar una reserva y liberar la franja horaria
  cancelarReserva(id: number | string): Observable<ApiResponse<ReservaResponse>> {
    return this.http.patch<ApiResponse<ReservaResponse>>(`${this.apiUrl}/reservas/${id}/cancelar`, {});
  }

  // 5. Cambiar estado de una reserva (ADMIN_CANCHA, SUPERADMIN)
  cambiarEstadoReserva(
    id: number,
    estado: 'CONFIRMADA' | 'COMPLETADA' | 'CANCELADA'
  ): Observable<ApiResponse<ReservaResponse>> {
    return this.http.patch<ApiResponse<ReservaResponse>>(
      `${this.apiUrl}/reservas/${id}/estado`,
      { estado }
    );
  }

  // 6. Listar reservas de un complejo (ADMIN_CANCHA, SUPERADMIN), fecha opcional (YYYY-MM-DD)
  obtenerReservasPorComplejo(complejoId: number | string, fecha?: string): Observable<ApiResponse<ReservaResponse[]>> {
    let params = new HttpParams();
    if (fecha) {
      params = params.set('fecha', fecha);
    }
    return this.http.get<ApiResponse<ReservaResponse[]>>(
      `${this.apiUrl}/reservas/complejo/${complejoId}`,
      { params }
    );
  }

  // 6. Listar reservas de una cancha (ADMIN_CANCHA, SUPERADMIN), fecha opcional (YYYY-MM-DD)
  obtenerReservasPorCancha(canchaId: number | string, fecha?: string): Observable<ApiResponse<ReservaResponse[]>> {
    let params = new HttpParams();
    if (fecha) {
      params = params.set('fecha', fecha);
    }
    return this.http.get<ApiResponse<ReservaResponse[]>>(
      `${this.apiUrl}/reservas/cancha/${canchaId}`,
      { params }
    );
  }
}
