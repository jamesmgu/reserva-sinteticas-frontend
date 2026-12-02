import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CanchaService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Obtener todas las canchas (público)
  obtenerCanchas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/canchas`);
  }

  // Obtener las canchas asociadas a un complejo específico
  obtenerCanchasPorComplejo(complejoId: number | string): Observable<any> {
    return this.http.get(`${this.apiUrl}/canchas/complejo/${complejoId}`);
  }

  // Obtener una cancha por ID (público)
  obtenerCanchaPorId(id: number | string): Observable<any> {
    return this.http.get(`${this.apiUrl}/canchas/${id}`);
  }

  // Crear una nueva cancha (usamos FormData por la imagen)
  crearCancha(canchaData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/canchas`, canchaData);
  }

  // Actualizar una cancha (multipart/form-data con 'cancha' y 'file' opcional)
  actualizarCancha(id: number | string, canchaData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/canchas/${id}`, canchaData);
  }

  // Eliminar una cancha
  eliminarCancha(id: number | string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/canchas/${id}`);
  }
}
