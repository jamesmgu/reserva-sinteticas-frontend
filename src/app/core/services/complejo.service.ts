import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ComplejoService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Obtener complejos (público)
  obtenerComplejos(): Observable<any> {
    return this.http.get(`${this.apiUrl}/complejos`);
  }

  // Obtener complejos del administrador autenticado (ADMIN_CANCHA ve sus sedes, SUPERADMIN ve todas)
  obtenerMisComplejos(): Observable<any> {
    return this.http.get(`${this.apiUrl}/complejos/mis-complejos`);
  }

  // Crear complejo
  crearComplejo(complejoData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/complejos`, complejoData);
  }

  // Actualizar complejo (multipart/form-data con 'complejo' y 'file' opcional)
  actualizarComplejo(id: number | string, complejoData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/complejos/${id}`, complejoData);
  }

  // Eliminar complejo
  eliminarComplejo(id: number | string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/complejos/${id}`);
  }

  // Obtener el catálogo de ciudades para el menú desplegable
  obtenerCiudades(): Observable<any> {
    return this.http.get(`${this.apiUrl}/ciudades`);
  }

  obtenerComplejoPorId(id: number | string): Observable<any> {
    return this.http.get(`${this.apiUrl}/complejos/${id}`);
  }
}
