# 02 · Ejecutar en desarrollo

La plataforma son **tres piezas**: la infraestructura de datos (en contenedores),
el **backend** NestJS y el **frontend** Next.js. El backend corre **nativo en el
host** (necesita el socket de Docker y, para la VPN real, la interfaz `wg0`).

## Requisitos previos
- **Node.js** + **pnpm 12** (`npm i -g pnpm`).
- **Docker** (con el usuario en el grupo `docker`).
- **gVisor** (`runsc`) instalado y registrado como runtime en
  `/etc/docker/daemon.json` — necesario para **iniciar laboratorios**. (Para solo
  tocar auth/módulos/UI no hace falta.)
- Linux. En local, la VPN corre en modo `dev` (no toca `wg0`).

---

## Los 3 pasos

### Paso 1 — Infraestructura (PostgreSQL + MongoDB)
```bash
cd docker
docker compose up -d
#  Postgres → 127.0.0.1:5432   ·   MongoDB → 127.0.0.1:27017   (usuario/clave: dhctf)
#  Opcional (pgAdmin en 127.0.0.1:8080):
#  docker compose --profile tools up -d
```

### Paso 2 — Backend (API NestJS)
```bash
cd backend
cp .env.example .env          # revisa DATABASE_URL, MONGO_URI, JWT_SECRET, WG_MODE=dev
pnpm install                  # el postinstall corre `prisma generate`
pnpm prisma:migrate           # aplica migraciones y regenera el cliente Prisma
pnpm prisma:seed              # datos de desarrollo (VulneraWeb + 3 módulos)
pnpm start:dev                # API en http://localhost:3001/v1
```

### Paso 3 — Frontend (Next.js)
```bash
cd frontend
cp .env.example .env          # NEXT_PUBLIC_API_URL=http://localhost:3001/v1
pnpm install
pnpm dev                      # app en http://localhost:3000
```

---

## Primer uso
1. Abre `http://localhost:3000` → **Regístrate**. El **primer usuario** registrado
   recibe el rol **`superuser`** automáticamente (acceso al panel admin).
2. Entra al **dashboard**. Para **iniciar un laboratorio** necesitas:
   - La imagen de la máquina **construida** en el host (ver `03-maquinas.md`).
   - gVisor funcionando.
   - Descargar/activar la **VPN** desde `/dashboard/vpn`.

## Notas útiles
- **El `.env` se lee solo al arrancar**: si lo editas, reinicia el backend
  (`start:dev` no recarga variables de entorno).
- **Base de datos limpia:** por diseño, el seed solo trae **VulneraWeb** y los
  módulos base. Las demás máquinas (FileLeak, ScriptNest) se agregan **por el
  panel admin**, demostrando ese flujo (ver `03-maquinas.md`).
- **Tests backend:** `pnpm test` (vitest). **Lint:** `pnpm lint` (oxlint).
- **Inspeccionar la BD:** `pnpm prisma:studio` (o pgAdmin con `--profile tools`).
- **MongoDB** está fijado en la versión 7 por incompatibilidad de 8.x/9.x con el
  kernel del host de desarrollo.
