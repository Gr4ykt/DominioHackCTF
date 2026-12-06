# 04 · Módulos de aprendizaje

## Qué son
Contenido teórico por categoría de vulnerabilidad, **bilingüe (ES/EN)**, con
**preguntas de validación** y progreso por usuario. Complementan las máquinas:
cada módulo suele estar alineado a la cadena de una máquina del catálogo.

## Estructura de un módulo
| Campo | Descripción |
|---|---|
| `slug` | Identificador URL-friendly único |
| `title_es` / `title_en` | Título bilingüe |
| `content_es` / `content_en` | Teoría en **markdown** (según `Accept-Language`) |
| `category` | Categoría (SQLi, LFI, SSTI, Access Control, PrivEsc…) |
| `order` | Orden de aparición |
| `is_active` | Si está publicado |
| `questions[]` | Preguntas de validación |

**Preguntas** (`module_questions`): dos tipos —
- `multiple_choice`: varias opciones (`module_options`), una correcta.
- `fill_blank`: respuesta de texto (comparación **sin distinguir mayúsculas**).

El progreso se guarda por pregunta en `user_module_progress`; el módulo se marca
**completo automáticamente** al responder bien todas las preguntas.

## Endpoints (resumen)
- Usuario: `GET /v1/modules`, `GET /v1/modules/:idOrSlug`,
  `GET /v1/modules/:idOrSlug/questions`, `POST /v1/modules/:idOrSlug/answer`.
- Admin: `GET /v1/modules/catalog`, `POST/PATCH/DELETE`, `PATCH …/toggle`,
  `PUT …/questions`.

## Dónde vive el contenido
- **Fuente en markdown:** `../contenido/modulos/` (un archivo por módulo, con la
  teoría ES/EN y las preguntas). Es el material para cargar.
- **Semilla de desarrollo:** `../backend/prisma/modules-seed.ts` (los módulos base
  que crea `pnpm prisma:seed`).

## Cómo cargar módulos
Dos vías (el backend queda intacto):
1. **Panel admin** (`/dashboard/admin/modules`): "Nuevo módulo" → pegar títulos,
   categoría, orden y el contenido markdown ES/EN; agregar las preguntas; publicar.
   Es la vía recomendada y la que se usa para **demostrar el flujo manual**.
2. **Seed** (`modules-seed.ts`): agregar un objeto `SeedModule` y correr
   `pnpm prisma:seed` (crea/actualiza por `slug` y reemplaza las preguntas).

## Módulos actuales
- Sembrados: `sqli-intro`, `enum-ctf`, `enum-linux`.
- Redactados para cargar (en `../contenido/modulos/`): Path Traversal/LFI, SSTI→RCE,
  Broken Access Control, Linux Capabilities.
