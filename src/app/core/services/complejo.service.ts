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

  // Obtener complejos
  obtenerComplejos(): Observable<any> {
    return this.http.get(`${this.apiUrl}/complejos`);
  }

  // Crear complejo
  crearComplejo(complejoData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/complejos`, complejoData);
  }

  // NUEVO: Obtener el catálogo de ciudades para el menú desplegable
  obtenerCiudades(): Observable<any> {
    return this.http.get(`${this.apiUrl}/ciudades`);
  }

  obtenerComplejoPorId(id: number | string): Observable<any> {
    return this.http.get(`${this.apiUrl}/complejos/${id}`);
  }
}
