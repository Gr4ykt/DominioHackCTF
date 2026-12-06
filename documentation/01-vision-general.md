# 01 · Visión general

## ¿Qué es DominioHackCTF?
Una **plataforma comunitaria de aprendizaje de hacking ético**, en español, sin
fines de lucro. Combina dos cosas:

1. **Módulos teóricos** por categoría (SQLi, LFI, SSTI, control de acceso,
   escalada de privilegios…), con preguntas de validación y progreso por usuario.
2. **Laboratorios CTF**: máquinas Linux vulnerables propias que se despliegan
   bajo demanda en **contenedores efímeros aislados**, accesibles solo por una
   **VPN WireGuard** individual. Cada máquina tiene flags `user` y `root` y un
   **writeup** que se desbloquea al resolverla.

Incluye además progreso personal, leaderboard y un panel de administración para
gestionar máquinas, flags, módulos y usuarios.

## Stack tecnológico
| Capa | Tecnología |
|---|---|
| Backend | **NestJS 12** (ESM), arquitectura hexagonal (ports & adapters) |
| ORM / datos | **Prisma 7** + **PostgreSQL** (datos transaccionales) |
| Logs / eventos | **MongoDB** (append-only: `activity_logs`, `lab_events`) |
| Frontend | **Next.js 16** + React 19 + Tailwind 4 + Base UI |
| Contenedores | **Docker** + **gVisor (`runsc`)** como runtime aislado |
| Red / VPN | **WireGuard** (`wg`) + **iptables** para aislamiento por sesión |
| Gestor de paquetes | **pnpm** |

## Piezas del sistema
- **API NestJS** (`:3001`, prefijo `/v1`): autenticación JWT, orquestación de
  labs, VPN, flags, módulos, usuarios. Corre **nativa en el host** (no en
  contenedor) porque necesita el socket de Docker y la interfaz `wg0`.
- **Frontend Next.js** (`:3000`): parte pública (home, login, registro, legal) y
  dashboard privado (labs, módulos, VPN, progreso, leaderboard, admin).
- **PostgreSQL**: usuarios, máquinas, flags (solo hash), sesiones de lab,
  progreso, configs WireGuard.
- **MongoDB**: eventos de seguridad y actividad (para auditoría / Wazuh a futuro).
- **Motor de labs**: usa `dockerode` para crear contenedores `runsc` en una red
  bridge por sesión; `@nestjs/schedule` expira los labs leyendo `expires_at`.
- **WireGuard + iptables**: un peer por usuario; reglas por sesión que permiten
  usuario ↔ su lab y bloquean todo lo demás.

## Arquitectura (resumen)
El núcleo de negocio no depende de la infraestructura: cada dependencia externa
(Docker, WireGuard, Prisma, Mongo, iptables) está detrás de un **puerto**
(interfaz) con **adaptadores** concretos. Esto permite, por ejemplo, un adaptador
`dev` de WireGuard que no toca `wg0` en local.

```
Usuario → Next.js (:3000) → NestJS API (:3001) → PostgreSQL / MongoDB
                                   │
                                   ├─ Docker (runsc) → contenedor del lab (red bridge aislada)
                                   └─ WireGuard (wg0) + iptables → túnel del usuario al lab
```

Para el detalle arquitectónico y el **porqué** de cada decisión, ver
`../entendimiento/` y `../claude/ARQUITECTURA.md`.

## Flujo crítico (de punta a punta)
`registro/login → listar máquinas → iniciar lab → descargar/activar VPN →
alcanzar el lab por el túnel → enviar flag → sumar puntos → desbloquear writeup`.

## Dónde seguir
- **Levantar en local:** `02-ejecutar-en-desarrollo.md` (los 3 pasos).
- **Máquinas:** `03-maquinas.md`. **Módulos:** `04-modulos.md`.
- **Producción:** `05-despliegue-produccion.md`.
