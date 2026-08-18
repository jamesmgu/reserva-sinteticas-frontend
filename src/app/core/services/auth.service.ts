import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';

// Tipamos la respuesta exacta que nos envía nuestro Spring Boot
export interface AuthResponse {
  data: {
    token: string;
  };
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = environment.apiUrl;

  // Inyectamos el HttpClient (es el equivalente al RestTemplate/WebClient de Spring)
  constructor(private http: HttpClient) { }

  // Método para hacer login
  login(credentials: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/usuarios/login`, credentials);
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/usuarios/registro`, userData);
  }

  // Guardar el token en el almacenamiento del navegador
  saveToken(token: string): void {
    localStorage.setItem('jwt_token', token);
  }

  // Obtener el token
  getToken(): string | null {
    return localStorage.getItem('jwt_token');
  }

  // Obtener el rol del usuario desencriptando el JWT
  getRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const decodedToken: any = jwtDecode(token);
      // Recuerda que en Spring Boot guardamos el claim como "rol"
      return decodedToken.rol;
    } catch (error) {
      console.error('Error al decodificar el token', error);
      return null;
    }
  }

  // Obtener el correo (subject) del usuario desencriptando el JWT
  getUserEmail(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const decodedToken: any = jwtDecode(token);
      // Spring Security por defecto guarda el nombre de usuario/email en el claim 'sub'
      return decodedToken.sub;
    } catch (error) {
      console.error('Error al decodificar el token', error);
      return null;
    }
  }

  // Cerrar sesión
  logout(): void {
    localStorage.removeItem('jwt_token');
  }
}
