---
slug: linux-capabilities
category: PrivEsc
order: 7
title_es: Escalada de privilegios por Linux Capabilities
title_en: Privilege Escalation via Linux Capabilities
is_active: true
maquina_relacionada: ScriptNest
---

# Escalada de privilegios por Linux Capabilities

## Teoría (ES) — `content_es`

## ¿Qué es?
Tradicionalmente Linux divide el mundo en **root (todo)** y **usuarios (casi
nada)**. Las **capabilities** rompen esa dicotomía: parten los privilegios de root
en **unidades más pequeñas** que se pueden otorgar de forma individual. Ejemplos:

- `cap_net_bind_service` → abrir puertos < 1024 sin ser root.
- `cap_setuid` / `cap_setgid` → cambiar el UID/GID del proceso.
- `cap_dac_override` → saltarse los permisos de lectura/escritura de archivos.
- `cap_sys_admin` → un cajón de sastre casi equivalente a root.

La idea es **mínimo privilegio**: dar a un binario solo lo que necesita en vez de
`setuid root`. El problema aparece cuando se le da **demasiado** a un binario
equivocado.

## El riesgo
Un binario puede **llevar capabilities** grabadas en un atributo extendido del
archivo (`security.capability`). Si un binario **potente** —sobre todo un
**intérprete** (python, perl, ruby, node)— lleva una capability peligrosa como
`cap_setuid`, **cualquier usuario** que pueda ejecutarlo puede usar esa capability
para **convertirse en root**. El intérprete hace lo que le pidas, y lo que le pides
es "ponme UID 0".

## ¿Cómo se explota? (paso a paso)
1. **Enumerar:** listar binarios con capabilities.
   ```bash
   getcap -r / 2>/dev/null
   ```
2. **Encontrar** algo peligroso, p. ej.:
   ```
   /usr/local/bin/python3.12 cap_setuid=ep
   ```
   (`e` = effective, `p` = permitted — la capability está activa.)
3. **Abusar** según **GTFOBins** (sección *Capabilities*). Con `cap_setuid` sobre
   un intérprete, se fija el UID a 0 y se lanza una shell:
   ```bash
   # ejemplo con un python que tiene cap_setuid (como en ScriptNest)
   python3 -c 'import os; os.setuid(0); os.system("/bin/bash")'
   ```
   `os.setuid(0)` solo funciona porque el binario **tiene la capability**; sin ella
   daría *Operation not permitted*.

**GTFOBins** es un catálogo de binarios Unix y cómo abusarlos (vía SUID, sudo,
capabilities, etc.) para escalar o romper restricciones; es la primera parada tras
enumerar.

## Nota sobre gVisor (clave en este proyecto)
Las máquinas de la plataforma corren bajo **gVisor** (`runsc`), un sandbox que
reimplementa el kernel en espacio de usuario. Dos hechos verificados:

- gVisor **NO honra el bit setuid** (rootfs montado `nosuid`): `sudo` y los
  binarios setuid clásicos **no** escalan.
- gVisor **SÍ honra las file-capabilities**.

Por eso la escalada de **ScriptNest** usa `cap_setuid` sobre un intérprete y **no**
`sudo`: es el camino que el sandbox permite. (Mismo motivo por el que FileLeak y
VulneraWeb escalan con un worker root, no con setuid.)

## Defensa
- **No asignar** capabilities potentes (`cap_setuid`, `cap_dac_override`,
  `cap_sys_admin`…) a **intérpretes** ni a binarios de propósito general.
- Preferir capabilities acotadas (p. ej. solo `cap_net_bind_service` a un servidor
  web) y **solo** al binario que de verdad la necesita.
- **Auditar** periódicamente: `getcap -r / 2>/dev/null`.
- **Mínimo privilegio**: si un servicio no necesita cambiar de UID, no debe poder.

## Referencias
- `man capabilities`, `man 8 getcap`, `man 8 setcap`.
- **GTFOBins** (sección *Capabilities*). HackTricks: *Linux Capabilities*.
- Practica la escalada por capability en la máquina **ScriptNest** de la plataforma.

---

## Theory (EN) — `content_en`

## What is it?
Traditionally Linux splits the world into **root (everything)** and **users
(almost nothing)**. **Capabilities** break that dichotomy: they divide root's
privileges into **smaller units** that can be granted individually. Examples:

- `cap_net_bind_service` → bind ports < 1024 without being root.
- `cap_setuid` / `cap_setgid` → change the process UID/GID.
- `cap_dac_override` → bypass file read/write permission checks.
- `cap_sys_admin` → a catch-all close to full root.

The goal is **least privilege**: give a binary only what it needs instead of
`setuid root`. The problem appears when **too much** is granted to the **wrong**
binary.

## The risk
A binary can **carry capabilities** stored in a file extended attribute
(`security.capability`). If a **powerful** binary — especially an **interpreter**
(python, perl, ruby, node) — carries a dangerous capability like `cap_setuid`,
**any user** who can run it can use that capability to **become root**. The
interpreter does whatever you ask, and what you ask is "set my UID to 0".

## How it's exploited (step by step)
1. **Enumerate:** list binaries with capabilities.
   ```bash
   getcap -r / 2>/dev/null
   ```
2. **Find** something dangerous, e.g.:
   ```
   /usr/local/bin/python3.12 cap_setuid=ep
   ```
   (`e` = effective, `p` = permitted — the capability is active.)
3. **Abuse** it per **GTFOBins** (*Capabilities* section). With `cap_setuid` on an
   interpreter, set the UID to 0 and spawn a shell:
   ```bash
   # example with a python carrying cap_setuid (as in ScriptNest)
   python3 -c 'import os; os.setuid(0); os.system("/bin/bash")'
   ```
   `os.setuid(0)` only works because the binary **has the capability**; without it
   it would return *Operation not permitted*.

**GTFOBins** is a catalog of Unix binaries and how to abuse them (via SUID, sudo,
capabilities, etc.) to escalate or break out of restrictions; it's the first stop
after enumerating.

## Note on gVisor (key in this project)
The platform's machines run under **gVisor** (`runsc`), a sandbox that
re-implements the kernel in user space. Two verified facts:

- gVisor **does NOT honor the setuid bit** (rootfs mounted `nosuid`): `sudo` and
  classic setuid binaries do **not** escalate.
- gVisor **DOES honor file capabilities**.

That's why **ScriptNest**'s escalation uses `cap_setuid` on an interpreter and
**not** `sudo`: it's the path the sandbox allows. (Same reason FileLeak and
VulneraWeb escalate via a root worker, not setuid.)

## Defense
- **Don't grant** powerful capabilities (`cap_setuid`, `cap_dac_override`,
  `cap_sys_admin`…) to **interpreters** or general-purpose binaries.
- Prefer scoped capabilities (e.g. only `cap_net_bind_service` to a web server)
  and **only** on the binary that truly needs it.
- **Audit** regularly: `getcap -r / 2>/dev/null`.
- **Least privilege**: if a service doesn't need to change UID, it shouldn't be
  able to.

## References
- `man capabilities`, `man 8 getcap`, `man 8 setcap`.
- **GTFOBins** (*Capabilities* section). HackTricks: *Linux Capabilities*.
- Practice capability-based escalation on the platform's **ScriptNest** machine.

---

## Preguntas de validación

1. **[multiple_choice]**
   - ES: ¿Qué comando lista los binarios con capabilities en el sistema?
   - EN: Which command lists binaries with capabilities on the system?
   - [x] `getcap -r /`
   - [ ] `ls -laR /`
   - [ ] `ps aux`

2. **[multiple_choice]**
   - ES: ¿Qué capability permite a un binario fijar el UID a 0 (root)?
   - EN: Which capability lets a binary set its UID to 0 (root)?
   - [x] `cap_setuid`
   - [ ] `cap_net_raw`
   - [ ] `cap_chown`

3. **[multiple_choice]**
   - ES: Bajo gVisor (runsc), ¿por qué la escalada usa capabilities y no `sudo`/setuid?
   - EN: Under gVisor (runsc), why does the escalation use capabilities instead of `sudo`/setuid?
   - [x] gVisor no honra el bit setuid pero sí las file-capabilities  ·  *(EN: gVisor doesn't honor the setuid bit but does honor file capabilities)*
   - [ ] Porque `sudo` no existe en Linux  ·  *(EN: Because `sudo` doesn't exist on Linux)*
   - [ ] Porque las capabilities son más lentas  ·  *(EN: Because capabilities are slower)*

4. **[fill_blank]**
   - ES: El sitio de referencia para abusar binarios/capabilities y escalar privilegios se llama ______.
   - EN: The reference site for abusing binaries/capabilities to escalate privileges is called ______.
   - **answer:** `GTFOBins`
