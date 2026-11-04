# Máquina Vulnerable 2 — FileLeak

## 1. Descripción general

FileLeak es la segunda máquina vulnerable del motor de laboratorios de DominioHackCTF, clasificada en dificultad **Easy**. Simula un servidor de archivos corporativo mal configurado — un portal interno de descarga de reportes/documentos — que expone rutas sensibles del sistema de archivos por validación insuficiente del parámetro que identifica el archivo a servir. A diferencia de VulneraWeb (máquina 1), que encadena tres categorías de vulnerabilidad distintas, FileLeak se enfoca en profundizar una sola familia de fallos — **Local File Inclusion** y **Path Traversal** — explotada en dos puntos de entrada diferentes de la misma aplicación, para que el usuario practique variantes de la misma técnica en contextos distintos (descarga de archivos vs. inclusión de plantillas).

La máquina se distribuye como imagen Docker autocontenida, bajo el mismo modelo "llegar y levantar" del resto del motor de laboratorios.

## 2. Objetivos de aprendizaje

| Categoría | Concepto que se evalúa |
|---|---|
| Path Traversal | Manipulación de un parámetro de nombre de archivo para escapar del directorio de descargas autorizado (`../../../../etc/passwd`) |
| Local File Inclusion | Inclusión de archivos del servidor como contenido de la aplicación (no solo descarga binaria), incluyendo lectura de código fuente y archivos de configuración |
| Reconocimiento post-explotación | Uso de la lectura arbitraria de archivos para pivotear hacia credenciales u otros servicios, sin disponer de RCE directo |

## 3. Stack técnico

- **Servidor web / backend:** Node.js + Express (servicio de descarga de archivos) — elegido para diversificar el stack respecto a VulneraWeb (PHP) y preparar al usuario para la sintaxis de vulnerabilidades en entornos JavaScript, consistente con el stack real de la plataforma
- **Sistema base:** Debian (imagen mínima)
- **Aislamiento de ejecución:** contenedor Docker bajo gVisor (`runsc`)
- **Persistencia:** sin persistencia entre reinicios, conforme al modelo de auto-expiración del motor

## 4. Superficie de ataque y cadena de explotación

FileLeak expone un servicio HTTP con dos puntos de entrada vulnerables, independientes entre sí mas complementarios en la narrativa de ataque:

### 4.1 Punto de entrada 1 — Path Traversal en descarga de reportes

- Un endpoint de descarga (`/download?file=reporte_octubre.pdf`) sirve archivos desde un directorio de reportes sin normalizar ni validar la ruta recibida.
- El parámetro `file` es manipulable con secuencias de traversal (`../../../../etc/passwd`, variantes codificadas en URL para evadir filtros superficiales: `%2e%2e%2f`) para leer archivos arbitrarios del sistema fuera del directorio autorizado.
- Resultado esperado: lectura de archivos del sistema operativo (ej. `/etc/passwd`) y, más relevante, de archivos propios de la aplicación fuera del árbol público (código fuente del backend, archivo `.env` con credenciales de un servicio secundario).

### 4.2 Punto de entrada 2 — Local File Inclusion en el motor de plantillas internas

- Una segunda funcionalidad, un visor de "plantillas de correo" o "notas internas" usado por el área administrativa (`/templates/render?name=bienvenida`), carga e interpreta el contenido de un archivo como parte de la respuesta, en lugar de solo devolverlo como descarga binaria.
- El parámetro `name` sufre la misma falta de validación, pero en este punto el impacto es mayor: al tratarse de inclusión (no solo lectura), el usuario puede exponer archivos de configuración interna del servicio (claves de API, cadenas de conexión) que FileLeak usa para comunicarse con un recurso secundario simulado (por ejemplo, un bucket de almacenamiento interno o un segundo servicio en la misma red de contenedores).
- Resultado esperado: extracción de credenciales internas que confirman la explotación completa de la cadena y sirven como evidencia del impacto (acceso a datos que debían permanecer privados).

## 5. Flags

| Flag | Punto de obtención | Nivel de acceso demostrado |
|---|---|---|
| `user.txt` | Tras explotar el path traversal en `/download` y leer el primer archivo fuera del directorio autorizado | Lectura arbitraria de archivos del sistema |
| `root.txt` | Tras explotar la LFI en `/templates/render` y extraer las credenciales internas del archivo de configuración de la aplicación | Acceso a secretos internos de la aplicación / compromiso completo de la confidencialidad del servicio |

> Nota de diseño: a diferencia de VulneraWeb, FileLeak no culmina en una shell de sistema operativo — su "root flag" representa el compromiso total de la confidencialidad del servicio (credenciales internas), no una escalación de privilegios a nivel de SO. Esto es intencional: refuerza que no todas las cadenas de explotación terminan en RCE, y que el impacto de un LFI por sí solo puede ser crítico.

## 6. Flujo de resolución esperado (resumen)

1. Reconocimiento del servicio web y enumeración de endpoints (`/download`, `/templates/render`).
2. Explotación de path traversal en `/download` → lectura de archivos fuera del directorio autorizado (`user.txt` disponible en este punto).
3. Identificación del segundo endpoint vulnerable (`/templates/render`) mediante enumeración o código fuente filtrado en el paso anterior.
4. Explotación de LFI en `/templates/render` → lectura del archivo de configuración interno de la aplicación.
5. Extracción de credenciales/secretos internos (`root.txt`).

## 7. Consideraciones de diseño

- Las dos vulnerabilidades son variantes de la misma familia (path traversal / inclusión de archivos), pero se diferencian deliberadamente por su mecanismo (descarga binaria vs. inclusión interpretada) y por su impacto (lectura de SO vs. extracción de secretos de aplicación), para que el usuario entienda los matices entre ambas sub-técnicas en vez de resolver dos instancias idénticas del mismo bug.
- No se introduce RCE ni escalación a nivel de sistema operativo en esta máquina, a diferencia de VulneraWeb y de la máquina 3 (XSS + RCE Flask + sudo/GTFOBins): FileLeak está acotada intencionalmente a la categoría LFI/Path Traversal para mantener la dificultad Easy y la progresión temática del módulo de aprendizaje correspondiente.
- El segundo endpoint (`/templates/render`) requiere que el usuario infiera su existencia a partir de pistas obtenidas en el primer paso (código fuente u otra evidencia filtrada por el path traversal inicial), reforzando la práctica de reconocimiento progresivo en lugar de exponer ambos endpoints de forma trivial desde el inicio.