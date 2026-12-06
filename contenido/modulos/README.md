# Módulos de aprendizaje — contenido

Fuente en markdown de los módulos teóricos. Cada archivo es **autocontenido** y
sirve para cargar el módulo por el panel admin (`/dashboard/admin/modules`) o, si
se quiere, para sembrarlo (`backend/prisma/modules-seed.ts`).

## Formato de cada archivo
- **Frontmatter** (`slug`, `category`, `order`, `title_es/en`, `is_active`,
  `maquina_relacionada`).
- **Teoría (ES)** → va en el campo `content_es` (markdown).
- **Theory (EN)** → va en el campo `content_en` (markdown).
- **Preguntas de validación**: cada una indica su `type`:
  - `multiple_choice`: opciones con `[x]` la correcta y `[ ]` las demás.
  - `fill_blank`: la línea **answer:** (comparación sin distinguir mayúsculas).

## Módulos ya en el sistema (sembrados)
1. `sqli-intro` — Introducción a SQL Injection (SQLi)
2. `enum-ctf` — Enumeración en CTF
3. `enum-linux` — Enumeración básica en Linux

## Módulos redactados aquí (para cargar)
Alineados a las máquinas del catálogo:

| Archivo | Tema | Máquina |
|---|---|---|
| `path-traversal-lfi.md` | Path Traversal / LFI | FileLeak |
| `ssti-rce.md` | SSTI → RCE | FileLeak |
| `broken-access-control.md` | Broken Access Control | ScriptNest |
| `linux-capabilities.md` | Escalada por capabilities | ScriptNest |

> **Carga:** se agregan por el panel admin (al menos uno de forma **manual**, para
> demostrar el flujo, como con las máquinas). El catálogo **no** viene con todo
> pre-sembrado por diseño.

## Cómo cargar un módulo por el panel
1. `/dashboard/admin/modules` → **Nuevo módulo**.
2. Pegar `title_es/en`, `category`, `order`, y el contenido markdown ES/EN.
3. Agregar las preguntas (tipo `multiple_choice` o `fill_blank`), marcando la
   opción correcta o la respuesta esperada.
4. Publicar (`is_active`).
