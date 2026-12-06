# 05 · Despliegue en producción

> Resumen operativo. El plan detallado, decisiones y lecciones (incluidas las de
> infraestructura ya vividas) están en `../docs/INFORME_DESPLIEGUE.md`.

## Topología prevista (VPS / AWS)
```
Internet → Nginx (80/443, TLS) → Next.js (:3000)  y  NestJS (:3001, /v1)
                                   PostgreSQL (:5432) y MongoDB (:27017) en localhost
                                   WireGuard wg0 (UDP 51820)
                                   contenedores gVisor en redes bridge aisladas
```
El **backend corre nativo en el host** (necesita `docker.sock` y `wg0`), detrás de
Nginx como reverse proxy con TLS.

## Diferencias clave respecto de desarrollo
- **VPN real:** `WG_MODE=cli` (en dev es `dev`), con `WG_SERVER_PUBLIC_KEY`,
  `WG_SERVER_ENDPOINT` (IP pública + UDP 51820 abierto) y los privilegios acotados
  para `wg`/`iptables` (sudoers restringido o `CAP_NET_ADMIN`, nunca `sudo`
  genérico).
- **Cookies/CORS:** `CORS_ORIGIN` y `FRONTEND_URL` al dominio real; cookie de
  refresh con `Secure` + `SameSite` + `COOKIE_DOMAIN`.
- **JWT:** `JWT_SECRET` fuerte y único de producción.
- **gVisor en la nube:** si la instancia no expone `/dev/kvm`, usar la plataforma
  **`systrap`** en lugar de `--platform=kvm`.

## Pasos (alto nivel)
1. Provisionar el host (Docker + gVisor `runsc`, WireGuard, Nginx, Node+pnpm).
2. PostgreSQL (o RDS) y MongoDB; aplicar migraciones y seed mínimo.
3. **Construir las imágenes** de las máquinas (`docker build -t <img>:latest .`).
4. Backend: `pnpm install` + `pnpm build` + arrancar con **systemd** (reinicio
   automático para el SLA de uptime).
5. Frontend: `pnpm build` + `pnpm start` (o export estático servido por Nginx).
6. Nginx: TLS (Let's Encrypt), `client_max_body_size` suficiente, proxy a `:3000`
   y `:3001`.
7. **Alta de máquinas y módulos por el panel admin** (el catálogo no viene
   pre-sembrado por diseño).
8. Abrir UDP 51820 (WireGuard) y verificar el flujo crítico de punta a punta.

## Pendientes de endurecimiento (post-MVP)
- Rate-limit / lockout en el login; cabeceras de seguridad en Nginx.
- Persistencia de reglas `iptables`/`nft` y reconstrucción de peers WireGuard tras
  reinicio.
- **Respaldos**: snapshot de la BD y copia del `.env` y las llaves.
- **Wazuh**: agente + logs estructurados para eventos de seguridad.
