import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Endpoint protegido para que el Superadmin cree a los Administradores de Cancha
  crearAdminCancha(adminData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/usuarios/admin`, adminData);
  }
}
