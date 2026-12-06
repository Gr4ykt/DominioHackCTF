---
slug: path-traversal-lfi
category: LFI
order: 4
title_es: Path Traversal y Local File Inclusion (LFI)
title_en: Path Traversal and Local File Inclusion (LFI)
is_active: true
maquina_relacionada: FileLeak
---

# Path Traversal y Local File Inclusion (LFI)

## Teoría (ES) — `content_es`

## ¿Qué es?
**Path Traversal** (o *directory traversal*) permite leer archivos **fuera del
directorio previsto** manipulando la ruta con secuencias como `../`. **LFI**
(*Local File Inclusion*) va un paso más allá: la aplicación no solo **lee** sino
que **incluye o interpreta** un archivo local cuya ruta elige el usuario. La
diferencia importa:

- **Path Traversal** → *leo* un archivo que no debía (fuga de información).
- **LFI** → el archivo se *ejecuta/interpreta* en el contexto de la app (puede
  terminar en ejecución de código).
- **RFI** (*Remote File Inclusion*) → la ruta incluida es una **URL remota**; hoy
  es raro porque los lenguajes lo deshabilitan por defecto, pero es el mismo
  patrón llevado al extremo.

Clasificación estándar: **CWE-22** (Path Traversal) y **CWE-98** (PHP file
inclusion). En OWASP cae bajo *Broken Access Control* / *Injection*.

## ¿Cómo ocurre?
Cuando la app construye una ruta de archivo con entrada del usuario **sin
validar**:

```
GET /download?file=reporte.pdf              → abre  ./archivos/reporte.pdf
GET /download?file=../../../../etc/passwd   → se sale del directorio
```

Cada `../` sube un nivel. Con suficientes se alcanza la raíz (`/`) y, desde ahí,
cualquier archivo que el **proceso** pueda leer. Variantes y evasiones típicas:

- **Codificación de URL:** `%2e%2e%2f` = `../`; doble codificación `%252e%252e%252f`
  cuando hay un decodificador intermedio.
- **Ruta absoluta:** si no se fuerza un prefijo, `file=/etc/passwd` basta sin `../`.
- **Null byte (histórico):** `archivo.pdf%00` cortaba la extensión en versiones
  antiguas de PHP/Perl.
- **Separadores mixtos / codificaciones Unicode** en Windows (`..\`, `%c0%af`).
- **Filtros ingenuos:** si el servidor borra `../` una sola vez, `....//` vuelve a
  formar `../` tras el reemplazo.

## Cómo detectarlo
1. Identifica parámetros que **nombran un archivo** (`file=`, `path=`, `page=`,
   `template=`, `lang=`, `download=`).
2. Prueba un valor legítimo y observa la respuesta; luego sube de a poco
   (`../`, `../../`, …) apuntando a un objetivo conocido como `/etc/passwd`.
3. Si la respuesta cambia a contenido de sistema, hay traversal confirmado.

## De "solo leer" a comprometer el servidor
Un traversal rara vez es el final: **leer el código fuente** revela rutas,
endpoints ocultos y, sobre todo, **`.env` con credenciales**. En stacks con
inclusión (PHP) se encadena a RCE mediante *wrappers* (`php://filter`,
`data://`), **log poisoning** o inclusión de archivos de sesión. Ese es
exactamente el hilo de la máquina **FileLeak**: el traversal filtra el código y
el `.env`, y eso abre la puerta a la siguiente vulnerabilidad (SSTI → RCE).

## Impacto
Fuga de archivos sensibles (`/etc/passwd`, código, `.env`, llaves privadas),
que a su vez habilita **toma de control** cuando las credenciales o el código
filtrado conducen a RCE. Pérdida de confidencialidad y, encadenado, de
integridad y disponibilidad.

## Defensa
- **Nunca** construir rutas con entrada cruda del usuario.
- **Canonicalizar** (`path.resolve` / `realpath`) y **verificar que la ruta
  resultante quede DENTRO** del directorio permitido (comparar el prefijo tras
  resolver, no antes).
- Mejor aún: servir por **id** desde un catálogo (`/download?id=42` → la app sabe
  la ruta), no por nombre de archivo del usuario.
- **Lista blanca** de archivos/extensiones permitidas.
- **Mínimo privilegio** del proceso: que el usuario del servicio no pueda leer lo
  que no le corresponde (en FileLeak, `root.txt` da 404 porque el proceso no es
  root).

## Referencias
- OWASP: *Path Traversal* y *Testing for Local File Inclusion* (WSTG).
- CWE-22 (Path Traversal), CWE-98 (PHP Remote/Local File Inclusion).
- Practica la cadena completa en la máquina **FileLeak** de la plataforma.

---

## Theory (EN) — `content_en`

## What is it?
**Path Traversal** (directory traversal) lets an attacker read files **outside the
intended directory** by manipulating the path with sequences like `../`. **LFI**
(Local File Inclusion) goes further: the app not only **reads** but **includes or
renders** a local file whose path the user chooses. The distinction matters:

- **Path Traversal** → *read* a file you shouldn't (information disclosure).
- **LFI** → the file is *executed/interpreted* in the app's context (can lead to
  code execution).
- **RFI** (Remote File Inclusion) → the included path is a **remote URL**; rare
  today because languages disable it by default, but the same pattern at its
  extreme.

Standard classification: **CWE-22** (Path Traversal) and **CWE-98** (PHP file
inclusion). In OWASP it falls under *Broken Access Control* / *Injection*.

## How it happens
When the app builds a file path from **unvalidated** user input:

```
GET /download?file=report.pdf               → opens ./files/report.pdf
GET /download?file=../../../../etc/passwd   → escapes the directory
```

Each `../` goes up one level. With enough of them you reach the root (`/`) and any
file the **process** can read. Typical variants and bypasses:

- **URL encoding:** `%2e%2e%2f` = `../`; double encoding `%252e%252e%252f` when a
  decoder sits in the middle.
- **Absolute path:** if no prefix is enforced, `file=/etc/passwd` works without
  `../`.
- **Null byte (historical):** `file.pdf%00` truncated the extension in old
  PHP/Perl.
- **Mixed separators / Unicode** on Windows (`..\`, `%c0%af`).
- **Naive filters:** if the server strips `../` once, `....//` re-forms `../`
  after the replacement.

## How to detect it
1. Spot parameters that **name a file** (`file=`, `path=`, `page=`, `template=`,
   `lang=`, `download=`).
2. Try a legitimate value and watch the response; then climb gradually (`../`,
   `../../`, …) toward a known target like `/etc/passwd`.
3. If the response turns into system content, traversal is confirmed.

## From "just reading" to server compromise
Traversal is rarely the end: **reading the source code** reveals paths, hidden
endpoints and, above all, **`.env` with credentials**. In inclusion stacks (PHP)
it chains to RCE via *wrappers* (`php://filter`, `data://`), **log poisoning** or
session-file inclusion. That is exactly the thread of the **FileLeak** machine:
traversal leaks the code and `.env`, which opens the door to the next flaw (SSTI →
RCE).

## Impact
Leakage of sensitive files (`/etc/passwd`, source, `.env`, private keys), which in
turn enables **takeover** when the leaked credentials or code lead to RCE. Loss of
confidentiality and, when chained, of integrity and availability.

## Defense
- **Never** build paths from raw user input.
- **Canonicalize** (`path.resolve` / `realpath`) and **verify the resulting path
  stays INSIDE** the allowed directory (compare the prefix *after* resolving, not
  before).
- Better: serve by **id** from a catalog (`/download?id=42` → the app knows the
  path), not by a user-supplied filename.
- **Allow-list** of permitted files/extensions.
- **Least privilege** for the process: the service user must not be able to read
  what it shouldn't (in FileLeak, `root.txt` returns 404 because the process isn't
  root).

## References
- OWASP: *Path Traversal* and *Testing for Local File Inclusion* (WSTG).
- CWE-22 (Path Traversal), CWE-98 (PHP Remote/Local File Inclusion).
- Practice the full chain on the platform's **FileLeak** machine.

---

## Preguntas de validación

1. **[multiple_choice]**
   - ES: ¿Qué secuencia caracteriza un ataque de path traversal?
   - EN: Which sequence characterizes a path traversal attack?
   - [x] `../`  ·  *(ES: `../` / EN: `../`)*
   - [ ] `&&`
   - [ ] `/*`

2. **[multiple_choice]**
   - ES: ¿Qué archivo de Linux se lee típicamente para confirmar lectura arbitraria?
   - EN: Which Linux file is typically read to confirm arbitrary file read?
   - [x] `/etc/passwd`
   - [ ] `/home/index.html`
   - [ ] `/var/www/logo.png`

3. **[multiple_choice]**
   - ES: ¿Cuál es la diferencia clave entre Path Traversal y LFI?
   - EN: What is the key difference between Path Traversal and LFI?
   - [x] LFI incluye/interpreta el archivo (puede ejecutar), el traversal solo lo lee  ·  *(EN: LFI includes/renders the file (can execute); traversal only reads it)*
   - [ ] No hay diferencia, son sinónimos exactos  ·  *(EN: No difference, they are exact synonyms)*
   - [ ] El traversal solo afecta a Windows  ·  *(EN: Traversal only affects Windows)*

4. **[fill_blank]**
   - ES: Completa: leer archivos fuera del directorio previsto usando `../` se llama path ______.
   - EN: Fill in: reading files outside the intended directory using `../` is called path ______.
   - **answer:** `traversal`
