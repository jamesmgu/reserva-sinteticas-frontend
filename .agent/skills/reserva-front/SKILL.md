---
name: reserva-front
description: Desarrolla componentes standalone, servicios HTTP y vistas con Angular Material para reserva_sinteticas.
---
# Frontend Angular Standalone - reserva_sinteticas

## Fuentes de verdad (leer antes de implementar)
- **Rutas y guards:** `src/app/app.routes.ts` y `src/app/core/guards/`.
- **Servicios API:** `src/app/core/services/` y `src/environments/environment.ts`.
- **Layout y menú por rol:** `src/app/features/layout/`.

## Flujo para nuevas vistas o módulos
1. **Servicio HTTP:** Crear o actualizar el servicio en `core/services/` consumiendo `environment.apiUrl`. Esperar respuestas envueltas en `{ data, message }` (`BodyResponseConfig`).
2. **Componente Standalone:** Generar con `standalone: true` e importar explícitamente en `@Component.imports` cada módulo de Angular Material y `RouterModule` usado en el HTML.
3. **Formularios y archivos:**
  - Para endpoints `multipart/form-data`, usar `FormData` y empaquetar el JSON en `new Blob([JSON.stringify(dto)], { type: 'application/json' })`.
  - Representar `metadatos` con `mat-slide-toggle` en formularios y `mat-chip-set` en vistas de detalle.
  - Mostrar listados como vista principal (con estado vacío amigable) y formularios de creación en un `mat-expansion-panel` que se cierre al guardar.
4. **Verificación:** Ejecutar `ng build` o validar que no haya errores `NG8001` / `NG8002` de imports faltantes.
