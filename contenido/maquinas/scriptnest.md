# ScriptNest

| Campo | Valor |
|---|---|
| Slug | `scriptnest` |
| Dificultad | Medium–Hard |
| Stack | Python 3 + Flask + SQLite |
| Orden recomendado | 3.ª (tras VulneraWeb y FileLeak) |
| Categorías | Broken Access Control · RCE (Python) · Escalada de privilegios |
| Flags | `user` + `root` |

## Qué enseña

Un portal interno con registro y login donde el atacante pasa de usuario común a
**root** encadenando tres conceptos que no aparecen en las otras máquinas:

1. **Control de acceso roto (mass-assignment).** Una función de edición de perfil
   confía en los campos que llegan del formulario y permite que el propio usuario
   se otorgue el rol de administrador. Enseña a pensar en *qué campos debería
   poder tocar el usuario* y por qué una lista blanca es obligatoria.
2. **RCE por escape de un "sandbox" de Python.** El panel de administración ofrece
   un ejecutor de expresiones Python "restringido". El ejercicio muestra que
   restringir con builtins vacíos + lista negra **no** basta: la jerarquía de
   objetos de Python permite alcanzar módulos ya cargados y ejecutar comandos.
3. **Escalada por capability.** En vez de `sudo` (inviable bajo gVisor), la
   escalada abusa de una **Linux capability** (`cap_setuid`) mal asignada a un
   binario, descubierta por enumeración y explotada según **GTFOBins**.

## Lugar en el catálogo

Tercer stack distinto del motor (máquina 1 = PHP/Apache/MariaDB; máquina 2 =
Node/Express/EJS; **máquina 3 = Python/Flask**), pensada para subir el nivel:
la primera combina inyección web clásica, la segunda gira en torno a
LFI/Path Traversal, y esta introduce **control de acceso + RCE en lenguaje
interpretado + escalada por capabilities**.

## Resumen de la cadena (sin spoilers)

Registro → auto-promoción a administrador por un fallo de control de acceso →
acceso al ejecutor del panel admin → escape del sandbox de Python ⇒ ejecución de
comandos como el usuario del servicio (**flag de usuario**) → enumeración de
capabilities → abuso de la capability del binario de mantenimiento ⇒ root
(**flag de root**).

El writeup oficial completo (con payloads) se desbloquea al resolver la máquina;
vive en `docs/writeups/ScriptNest/`.
