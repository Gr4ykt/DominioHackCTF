# VulneraWeb

| Campo | Valor |
|---|---|
| Slug | `vulneraweb` |
| Dificultad | Easy |
| Stack | PHP + Apache + MariaDB |
| Orden recomendado | 1.ª (puerta de entrada) |
| Categorías | SQL Injection · Local File Inclusion · Escalada de privilegios |
| Flags | `user` + `root` |

## Qué enseña
La máquina de entrada: una aplicación web administrativa *legacy* con tres fallos
clásicos encadenados, para que el usuario dé sus primeros pasos de punta a punta
(de anónimo a root).

1. **SQL Injection** en el login: una consulta construida concatenando la entrada
   del usuario permite **evadir la autenticación** o extraer credenciales.
2. **Local File Inclusion** tras autenticarse: una función que carga archivos por
   un parámetro sin validar deja **leer archivos del servidor** (incluida la flag
   de usuario).
3. **Escalada de privilegios**: una funcionalidad administrativa mal controlada
   permite **ejecutar comandos** y llegar a root.

## Lugar en el catálogo
Es la **primera** máquina (Easy): introduce las categorías web más comunes. Las
siguientes suben el nivel y cambian de stack (FileLeak = Node; ScriptNest =
Python).

## Resumen de la cadena (sin spoilers)
SQLi en el login → acceso autenticado → LFI para leer el sistema (**flag de
usuario**) → abuso de una consola/función administrativa para ejecutar comandos →
root (**flag de root**).

La escalada **no** usa `sudo`/setuid (gVisor no los honra): se apoya en una
funcionalidad privilegiada de la propia app. El writeup oficial completo se
desbloquea al resolver la máquina (`docs/writeups/VulneraWeb/`).
