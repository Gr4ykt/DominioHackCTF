# Máquina Vulnerable 3 — ShadowAdmin

## 1. Descripción general

ShadowAdmin es la tercera máquina vulnerable del motor de laboratorios de DominioHackCTF, clasificada en dificultad **Medium**. Simula un panel administrativo interno con una funcionalidad operativa mal diseñada que permite inyección de comandos, y un sistema operativo subyacente con una regla de `sudo` mal configurada sobre un binario explotable (documentado en GTFOBins). A diferencia de VulneraWeb y FileLeak, que se centran en vulnerabilidades puramente de aplicación web, ShadowAdmin obliga al usuario a transicionar desde la capa de aplicación hacia la capa de sistema operativo, practicando la enumeración de privilegios sudo como técnica central de post-explotación.

La máquina se distribuye como imagen Docker autocontenida, bajo el mismo modelo "llegar y levantar" del resto del motor de laboratorios.

## 2. Objetivos de aprendizaje

| Categoría | Concepto que se evalúa |
|---|---|
| Compromiso de panel inicial | Explotación de una funcionalidad administrativa que ejecuta comandos del sistema a partir de input no sanitizado (command injection) |
| Enumeración de privilegios | Uso de `sudo -l` para identificar binarios que el usuario comprometido puede ejecutar con privilegios elevados |
| Escalación de privilegios (Misconfig / GTFOBins) | Abuso de un binario legítimo mal permisado en la configuración de `sudo` para obtener una shell root, siguiendo una técnica documentada en GTFOBins |

## 3. Stack técnico

- **Servidor web / panel:** aplicación web ligera (Python/Flask o Node.js, a definir según diversificación de stack respecto a las máquinas 1 y 2) que expone un panel administrativo con autenticación básica
- **Sistema base:** Debian (imagen mínima)
- **Aislamiento de ejecución:** contenedor Docker bajo gVisor (`runsc`)
- **Persistencia:** sin persistencia entre reinicios, conforme al modelo de auto-expiración del motor

## 4. Superficie de ataque y cadena de explotación

ShadowAdmin expone un panel administrativo con credenciales obtenibles por fuerza bruta/diccionario simple o por una debilidad de autenticación menor (a definir en el detalle de implementación), seguido de una funcionalidad vulnerable a inyección de comandos, y culmina en una escalación de privilegios por configuración incorrecta de `sudo`.

### 4.1 Punto de entrada 1 — Compromiso del panel inicial (Command Injection)

- El panel administrativo incluye una herramienta operativa legítima (por ejemplo, un diagnóstico de red tipo "ping a un host" o una utilidad de "backup de logs") que construye un comando de shell concatenando directamente el input del usuario, sin sanitización ni uso de APIs seguras de ejecución (`subprocess` con lista de argumentos, `execFile`, etc.).
- El campo de entrada (ej. `host` en la herramienta de ping) es inyectable mediante operadores de shell (`; whoami`, `&& id`, `` ` `` backticks) para ejecutar comandos arbitrarios en el contexto del proceso del servidor web.
- Resultado esperado: ejecución de comandos arbitrarios como el usuario de servicio (no root), suficiente para obtener una shell interactiva de bajo privilegio.

### 4.2 Punto de entrada 2 — Escalación de privilegios vía sudo mal configurado

- Una vez con shell de bajo privilegio, la enumeración estándar de post-explotación revela, mediante `sudo -l`, que el usuario de servicio puede ejecutar un binario específico como root sin contraseña (`NOPASSWD`), sin que esa regla esté justificada por una necesidad operativa real — el antipatrón de misconfiguración central de la máquina.
- El binario expuesto corresponde a uno de los casos documentados en GTFOBins (por ejemplo `find`, `vim`, `less`, `awk` o similar — a definir en el detalle de implementación) que permite, a través de su funcionalidad legítima, generar una shell con los privilegios heredados de `sudo`.
- El usuario debe identificar el binario en GTFOBins, construir el payload correspondiente a esa técnica específica y ejecutar la escalación para obtener una shell root.
- Resultado esperado: shell interactiva con privilegios root.

## 5. Flags

| Flag | Punto de obtención | Nivel de acceso demostrado |
|---|---|---|
| `user.txt` | Tras explotar el command injection en la herramienta del panel y obtener shell como usuario de servicio | Ejecución de comandos de aplicación / acceso de bajo privilegio |
| `root.txt` | Tras explotar la regla de sudo mal configurada sobre el binario vulnerable | Control total del sistema (root) |

## 6. Flujo de resolución esperado (resumen)

1. Reconocimiento del servicio web y acceso al panel administrativo (autenticación débil o credenciales por defecto).
2. Identificación de la herramienta operativa vulnerable a command injection dentro del panel.
3. Explotación del command injection → shell de bajo privilegio (`user.txt` disponible en este punto).
4. Enumeración de privilegios con `sudo -l` → identificación del binario mal configurado.
5. Búsqueda de la técnica correspondiente en GTFOBins y ejecución del payload de escalación.
6. Obtención de shell root (`root.txt`).

## 7. Consideraciones de diseño

- El acceso inicial al panel administrativo no debe depender de una vulnerabilidad de autenticación compleja (SQLi, bypass avanzado), ya que esa categoría ya fue cubierta en VulneraWeb; se opta por una debilidad de autenticación simple (credenciales débiles/por defecto) para mantener el foco pedagógico de esta máquina en command injection y privesc por sudo.
- El binario elegido para la regla de `sudo` debe ser uno con una entrada clara y vigente en GTFOBins, evitando binarios cuya técnica de explotación dependa de versiones muy específicas que puedan no estar disponibles en la imagen base Debian elegida.
- A diferencia de VulneraWeb (privesc vía funcionalidad administrativa ad-hoc) y de la futura máquina de RCE en Flask, ShadowAdmin aísla la escalación de privilegios como objetivo de aprendizaje explícito y autocontenido, apoyándose en una herramienta externa real (GTFOBins) que el usuario deberá consultar, acercando la experiencia del laboratorio a una metodología de explotación real.
- Queda pendiente de definición en la fase de implementación: el mecanismo exacto de autenticación débil del panel, el stack definitivo (Flask vs Node.js) y el binario GTFOBins específico a utilizar.