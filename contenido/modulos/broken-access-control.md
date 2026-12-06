---
slug: broken-access-control
category: Access Control
order: 6
title_es: Broken Access Control (control de acceso roto)
title_en: Broken Access Control
is_active: true
maquina_relacionada: ScriptNest
---

# Broken Access Control (control de acceso roto)

## Teoría (ES) — `content_es`

## ¿Qué es?
**Broken Access Control** ocurre cuando la aplicación **no verifica
correctamente** qué puede ver o hacer cada usuario. Es el **riesgo #1 del OWASP
Top 10 (2021)**: fue la categoría con más incidencias en aplicaciones reales.
Incluye acceder a recursos de otros, ejecutar acciones privilegiadas sin serlo o
modificar campos que no deberían ser editables.

Dos conceptos que conviene separar:

- **Autenticación** = *quién eres* (login).
- **Autorización** = *qué puedes hacer*. El control de acceso roto es una falla de
  **autorización**: el usuario está autenticado, pero el servidor no comprueba sus
  permisos para esa acción o recurso.

## Variantes frecuentes
- **IDOR** (referencia directa insegura a objeto): `/factura/123` → cambiar a
  `/factura/124` y ver la de otro usuario. El servidor sirve el recurso sin
  comprobar que te pertenece.
- **Mass-assignment / parameter tampering:** un endpoint aplica **a ciegas** los
  campos que llegan en el formulario o JSON; agregar `is_admin=1` (o `role=admin`)
  otorga privilegios. **Es exactamente el primer paso de la máquina ScriptNest.**
- **Elevación vertical vs. horizontal:** *vertical* = un usuario normal hace algo
  de admin; *horizontal* = un usuario accede a datos de **otro usuario del mismo
  nivel**.
- **Falta de verificación de rol en el servidor:** confiar en que "el botón no
  aparece" o "la ruta no está en el menú", sin comprobar el permiso en el backend.
  Ocultar en la UI **no es** controlar el acceso.
- **Forzado de navegación / métodos:** llegar directo a `/admin` o usar un `PUT`
  donde la UI solo ofrece `GET`.

## Cómo detectarlo
1. Autentícate con un usuario de **bajo privilegio**.
2. Prueba a **repetir peticiones** cambiando ids, roles o campos ocultos (con dos
   cuentas se compara qué ve cada una).
3. Intenta llegar **directamente** a rutas o acciones de admin sin pasar por la UI.
4. En formularios, **añade campos que no están en pantalla** (`is_admin`, `role`,
   `verified`) y observa si el servidor los acepta.

## Impacto
Escalada de privilegios, acceso y modificación de datos ajenos, acciones no
autorizadas. En **ScriptNest**, un mass-assignment convierte una cuenta normal en
**admin**, lo que habilita el panel y, con él, la siguiente vulnerabilidad.

## Defensa
- Verificar **autorización en el servidor**, en **cada** petición y **por
  recurso** (no solo "¿está logueado?", sino "¿puede ESTE usuario hacer ESTO sobre
  ESTE objeto?").
- **Lista blanca** de campos editables; **nunca** asignar campos sensibles
  (`role`, `is_admin`, `owner_id`) desde el cuerpo de la petición (DTO explícito,
  no "aplica todo lo que vino").
- **Negar por defecto**: sin regla que permita, se rechaza.
- No confiar en controles del lado cliente; centralizar la lógica de permisos.
- Registrar y alertar los fallos de autorización repetidos.

## Referencias
- OWASP Top 10 (2021) **A01: Broken Access Control**; OWASP WSTG (Authorization).
- CWE-284 (Improper Access Control), CWE-639 (IDOR), CWE-915 (Mass Assignment).
- Practica el mass-assignment en la máquina **ScriptNest** de la plataforma.

---

## Theory (EN) — `content_en`

## What is it?
**Broken Access Control** happens when the app **fails to properly verify** what
each user may see or do. It is the **#1 risk in the OWASP Top 10 (2021)** — the
category with the most occurrences in real applications. It covers accessing other
users' resources, performing privileged actions without being privileged, or
modifying fields that should not be editable.

Two concepts worth separating:

- **Authentication** = *who you are* (login).
- **Authorization** = *what you can do*. Broken access control is an
  **authorization** failure: the user is authenticated, but the server does not
  check their permission for that action or resource.

## Common variants
- **IDOR** (insecure direct object reference): `/invoice/123` → change to
  `/invoice/124` and view someone else's. The server returns the resource without
  checking it belongs to you.
- **Mass-assignment / parameter tampering:** an endpoint **blindly** applies the
  fields arriving in the form or JSON; adding `is_admin=1` (or `role=admin`)
  grants privileges. **This is exactly the first step of the ScriptNest machine.**
- **Vertical vs. horizontal elevation:** *vertical* = a normal user does something
  admin-only; *horizontal* = a user reaches **another same-level user's** data.
- **Missing server-side role checks:** trusting that "the button isn't shown" or
  "the route isn't in the menu", without checking the permission on the backend.
  Hiding in the UI is **not** access control.
- **Forced browsing / method tampering:** going straight to `/admin` or using a
  `PUT` where the UI only offers `GET`.

## How to detect it
1. Log in as a **low-privilege** user.
2. **Replay requests** changing ids, roles or hidden fields (with two accounts you
   compare what each one sees).
3. Try to reach **admin routes or actions directly**, bypassing the UI.
4. In forms, **add fields that aren't on screen** (`is_admin`, `role`,
   `verified`) and see whether the server accepts them.

## Impact
Privilege escalation, access to and modification of other users' data,
unauthorized actions. In **ScriptNest**, a mass-assignment turns a normal account
into **admin**, which unlocks the panel and, with it, the next vulnerability.

## Defense
- Enforce **authorization on the server**, on **every** request and **per
  resource** (not just "is the user logged in?" but "can THIS user do THIS to THIS
  object?").
- **Allow-list** of editable fields; **never** assign sensitive fields (`role`,
  `is_admin`, `owner_id`) from the request body (explicit DTO, not "apply
  everything that came in").
- **Deny by default**: with no rule that allows, reject.
- Don't trust client-side controls; centralize permission logic.
- Log and alert on repeated authorization failures.

## References
- OWASP Top 10 (2021) **A01: Broken Access Control**; OWASP WSTG (Authorization).
- CWE-284 (Improper Access Control), CWE-639 (IDOR), CWE-915 (Mass Assignment).
- Practice mass-assignment on the platform's **ScriptNest** machine.

---

## Preguntas de validación

1. **[multiple_choice]**
   - ES: Cambiar `/pedido/100` por `/pedido/101` para ver el de otro usuario es un ejemplo de:
   - EN: Changing `/order/100` to `/order/101` to view another user's is an example of:
   - [x] IDOR (referencia directa insegura a objeto)  ·  *(EN: IDOR (insecure direct object reference))*
   - [ ] SQL Injection
   - [ ] Cross-Site Scripting (XSS)

2. **[multiple_choice]**
   - ES: Si el formulario solo muestra nombre y correo, pero el backend acepta `is_admin=1`, ¿qué fallo es?
   - EN: If the form only shows name and email, but the backend accepts `is_admin=1`, which flaw is it?
   - [x] Mass-assignment (asignación masiva)
   - [ ] CSRF
   - [ ] Clickjacking

3. **[multiple_choice]**
   - ES: ¿Qué distingue a la autorización de la autenticación?
   - EN: What distinguishes authorization from authentication?
   - [x] La autorización decide *qué puedes hacer*; la autenticación, *quién eres*  ·  *(EN: Authorization decides *what you can do*; authentication, *who you are*)*
   - [ ] Son lo mismo con distinto nombre  ·  *(EN: They are the same thing under different names)*
   - [ ] La autorización solo aplica a administradores  ·  *(EN: Authorization only applies to admins)*

4. **[fill_blank]**
   - ES: Completa: la verificación de autorización debe hacerse siempre en el lado del ______ (no en el cliente).
   - EN: Fill in: authorization must always be enforced on the ______ side (not the client).
   - **answer:** `servidor`  *(EN acepta: `server`)*
