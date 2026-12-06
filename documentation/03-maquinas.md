# 03 · Máquinas vulnerables

## Modelo
- **Un laboratorio activo por usuario** (no por máquina).
- Cada sesión levanta **un contenedor** bajo **gVisor (`runsc`)** en su **propia
  red bridge** (`10.20.X.0/24`), **sin publicar puertos en el host**: al lab se
  llega **solo por la VPN**.
- Duración: **1 h base**, extensiones de **+30 min**, tope **2 h**. Al expirar, el
  contenedor y su red se **destruyen automáticamente**.
- **Flags estáticas por máquina**: viven en texto plano **dentro de la imagen**;
  en la base de datos se guarda **solo el hash + salt** (SHA-256).

## Estructura de una máquina
Cada máquina vive en `docker/Machines/<Nombre>/`:
```
<Nombre>/
├── Dockerfile            # un solo contenedor con todo el stack + flags adentro
├── docker-compose.yml    # ejecución local bajo runsc (solo loopback)
├── scripts/entrypoint.sh # arranque (servicio sin privilegios; ajustes de gVisor)
├── flags/                # user.txt y root.txt (texto plano, solo en la imagen)
├── src/ (config/ db/ …)  # código de la app vulnerable
└── <NOMBRE>.md           # especificación de la cadena de explotación
```
Molde probado: **VulneraWeb**. Catálogo actual: **VulneraWeb** (SQLi→LFI→RCE),
**FileLeak** (Path Traversal→SSTI→worker root), **ScriptNest**
(Broken Access→sandbox escape→capability).

## Compatibilidad con gVisor (reglas de oro)
- El **bit setuid NO se honra** bajo `runsc`: `sudo` y binarios setuid **no**
  escalan. Para privesc usa **file-capabilities** (`cap_setuid+ep`, honradas) o un
  **worker root** que ejecute scripts de un directorio escribible.
- **MariaDB/InnoDB** requiere `innodb_use_native_aio = 0`.
- El motor arranca el contenedor con **`--cap-drop ALL`**: la máquina debe
  funcionar así (agregar capabilities puntuales solo si una máquina lo exige).

## Alta de una máquina (2 fases)
El panel **no construye** la imagen; solo registra la fila del catálogo.

**Fase A — Imagen (en el host del backend):**
```bash
cd docker/Machines/<Nombre>
docker build -t <imagen>:latest .
docker images | grep <imagen>
```

**Fase B — Registro (panel `/dashboard/admin/machines`):** crear la máquina con
`nombre`, `slug`, `imagen Docker` (el tag de la Fase A), `puerto interno`,
`categoría`, `puntos`, `dificultad`, `descripción`, `writeup ES/EN`. Luego cargar
las **2 flags** (texto plano que coincida con las de la imagen; se guarda el hash)
y **activar**.

Detalle paso a paso en `../docs/CREAR_MAQUINAS.md`.

## Ciclo de vida del lab
`INACTIVE → STARTING → ACTIVE → (EXPIRING a −10 min) → EXPIRED`, o `STOPPED` si el
usuario lo detiene. Un job de `@nestjs/schedule` revisa `lab_sessions.expires_at`
en PostgreSQL (sobrevive a reinicios) y destruye lo vencido. Las flags ya
obtenidas **no se pierden** al destruir el contenedor.

## Red y aislamiento
El host enruta el tráfico del peer VPN hacia la red bridge del lab con reglas
`iptables` que el backend crea al iniciar y borra al detener:
- usuario ↔ **su** lab permitido (ambos sentidos, para reverse shells);
- lab → internet / host / otros labs **bloqueado**; usuario → otros labs
  **bloqueado**.

Ver `../claude/POC_RED.md` para la validación de red de extremo a extremo.
