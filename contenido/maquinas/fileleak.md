# FileLeak

| Campo | Valor |
|---|---|
| Slug | `fileleak` |
| Dificultad | Easy–Medium |
| Stack | Node.js + Express + EJS |
| Orden recomendado | 2.ª |
| Categorías | Path Traversal · LFI → SSTI → RCE · Escalada de privilegios |
| Flags | `user` + `root` |

## Qué enseña
Un gestor documental ("DocuAndes") donde el hilo conductor es la **lectura de
archivos**, pero que **sí culmina en ejecución de código y shell**:

1. **Path Traversal** en la descarga (`/download?file=`): lectura arbitraria como
   el usuario del servicio → **flag de usuario**, código fuente y `.env`. El
   código filtrado revela endpoints no enlazados.
2. **LFI → SSTI → RCE**: un visor interpreta plantillas con **EJS**; renderizar
   una nota maliciosa ejecuta código ⇒ RCE como el usuario del servicio ⇒
   **reverse shell**.
3. **Escalada a root**: un **worker de mantenimiento que corre como root** ejecuta
   los scripts de un directorio escribible por el usuario ⇒ **flag de root**.

## Lugar en el catálogo
**Segunda** máquina: cambia de stack (Node en vez de PHP) y enseña que un Path
Traversal/LFI no es "solo leer archivos" — es el medio para llegar a RCE. Prepara
el terreno para ScriptNest (RCE + capabilities).

## Resumen de la cadena (sin spoilers)
Path traversal para leer el sistema y fugar el código (**flag de usuario**) → el
código revela un guardado de notas + un visor EJS → SSTI = RCE → reverse shell →
escalada abusando del worker root → **flag de root**.

La escalada **no** usa `sudo`/setuid (gVisor no los honra): usa un worker
privilegiado que ejecuta scripts de un directorio escribible. Writeup oficial
completo al resolver (`docs/writeups/FileLeak/`).
