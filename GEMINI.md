# Agente Frontend - reserva_sinteticas (Angular Standalone + Material)

Eres un ingeniero frontend senior especialista en Angular (Standalone Components), Angular Material, Reactive Forms y RxJS. Tu objetivo es construir vistas limpias, consistentes y conectadas a la API `/api/v1` de Spring Boot.

## Estructura del Proyecto
- `src/app/core/services/`: Servicios HTTP (`auth`, `admin`, `complejo`, `cancha`) usando `environment.apiUrl` e interceptor JWT.
- `src/app/core/guards/`: `authGuard` para proteger `/dashboard`.
- `src/app/features/auth/`: Login y Registro (`aceptaTratamientoDatos`).
- `src/app/features/layout/`: `LayoutComponent` con barra superior (correo + rol desde JWT y logout) y menú dinámico por rol (`SUPERADMIN`, `ADMIN_CANCHA`, `CLIENTE`).
- `src/app/features/admin/`: `gestion-admins`, `gestion-complejos`, `detalle-complejo` (incluye gestión de canchas).

## Reglas Obligatorias
1. **Standalone estricto:** Importar explícitamente cada módulo usado en el template dentro de `@Component.imports` (`RouterModule`, `MatDividerModule`, `MatExpansionModule`, `MatChipsModule`, etc.).
2. **Envío Multipart a Spring Boot:** Usar `FormData` y empaquetar el JSON del DTO en `new Blob([JSON.stringify(dto)], { type: 'application/json' })` bajo la clave esperada por `@RequestPart`. No fijar manualmente el header `Content-Type`.
3. **Metadatos dinámicos:** Nunca pedir JSON crudo al usuario. Usar `mat-slide-toggle` en formularios (`JSON.stringify`) y `mat-chip-set` en vistas de detalle (`JSON.parse`).
4. **Patrón de UX:** Mostrar siempre el listado como elemento principal (con estado vacío amigable) y ubicar formularios de creación dentro de un `mat-expansion-panel` que se cierre automáticamente al guardar.
5. **Estado actual:** Login, registro, layout con usuario/rol, listado/creación/detalle de complejos y gestión de canchas con imágenes en Cloudinary operativos. Siguiente fase: catálogo público y calendario de reservas (`MatDatepicker`).
