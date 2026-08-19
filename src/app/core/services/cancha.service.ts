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

  // Obtener las canchas asociadas a un complejo específico
  obtenerCanchasPorComplejo(complejoId: number | string): Observable<any> {
    return this.http.get(`${this.apiUrl}/canchas/complejo/${complejoId}`);
  }

  // Crear una nueva cancha (usamos FormData por la imagen)
  crearCancha(canchaData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/canchas`, canchaData);
  }
}
