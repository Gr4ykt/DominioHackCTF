---
slug: ssti-rce
category: SSTI
order: 5
title_es: Server-Side Template Injection (SSTI) y RCE
title_en: Server-Side Template Injection (SSTI) and RCE
is_active: true
maquina_relacionada: FileLeak
---

# Server-Side Template Injection (SSTI) y RCE

## Teoría (ES) — `content_es`

## ¿Qué es?
**SSTI** ocurre cuando una aplicación inserta entrada del usuario **directamente
en una plantilla del lado del servidor** (EJS, Jinja2, Twig, Freemarker, Handlebars,
etc.) y el motor la **interpreta como código de plantilla**, no como datos. Como
muchos motores exponen acceso a objetos del lenguaje, una SSTI suele escalar hasta
**ejecución de código remoto (RCE)**.

Clave para entenderlo: una plantilla es **código**. Si el usuario puede escribir
parte de la plantilla (no solo rellenar variables), puede escribir **lógica** que
el servidor ejecuta. Clasificación: **CWE-1336** (Server-Side Template Injection).

## ¿Cómo ocurre?
El error típico es **concatenar** la entrada del usuario dentro de la plantilla en
lugar de pasarla como **variable de datos**:

```js
// MAL: el nombre entra como parte de la plantilla → SSTI
res.send(ejs.render(`<h1>Hola ${userInput}</h1>`))

// BIEN: el nombre es un dato, la plantilla es fija
res.send(ejs.render("<h1>Hola <%= name %></h1>", { name: userInput }))
```

Otra vía (la de **FileLeak**): un visor que **renderiza como plantilla** un archivo
cuyo contenido controla el usuario (una "nota" guardada), en vez de mostrarlo como
texto.

## Cómo detectarlo
1. **Sonda matemática:** envía `${7*7}`, `{{7*7}}`, `<%= 7*7 %>`, `#{7*7}`.
2. Si la respuesta muestra **`49`** en lugar del texto literal, el motor evalúa la
   expresión → hay inyección.
3. **Identifica el motor** por qué sintaxis funciona (`{{7*7}}` sugiere Jinja2/Twig;
   `<%= %>` sugiere EJS/ERB; `#{}` sugiere otras). El árbol de decisión de
   PortSwigger ayuda a distinguirlos.

Payload de prueba conceptual por motor:

```
EJS:     <%= 7*7 %>          o   <% ... %>
Jinja2:  {{ 7*7 }}
Twig:    {{ 7*7 }}
```

## De sonda a RCE
Confirmada la evaluación, se busca un objeto que llegue al sistema:

- **EJS / Node:** `process.mainModule.require('child_process').execSync('id')`.
- **Jinja2 / Python:** navegar la jerarquía de clases
  (`().__class__.__mro__[...]__subclasses__()`) hasta `Popen`/`os.system`.

En **FileLeak**, la SSTI en el visor de plantillas da **shell como el usuario del
servicio**; desde ahí se **escala a root** abusando de un worker privilegiado.

## Impacto
RCE con los privilegios del proceso web: lectura/escritura de archivos, pivoteo,
instalación de backdoors y, encadenado con una escalada, **control total del host**.

## Defensa
- **No renderizar como plantilla** contenido del usuario; **separar datos de
  plantillas** y pasar la entrada **siempre como variable**, nunca concatenada.
- Usar **autoescape** por defecto.
- Si de verdad se necesita que el usuario aporte plantillas, usar un **motor
  sandboxed** / lista blanca de expresiones (y aun así desconfiar).
- **Mínimo privilegio** del proceso y aislamiento (contenedor), para contener el
  impacto de una ejecución.

## Referencias
- PortSwigger Web Security Academy: *Server-side template injection*.
- OWASP WSTG: *Testing for Server-Side Template Injection*. CWE-1336.
- Practica SSTI → RCE en la máquina **FileLeak** de la plataforma.

---

## Theory (EN) — `content_en`

## What is it?
**SSTI** happens when an app inserts user input **directly into a server-side
template** (EJS, Jinja2, Twig, Freemarker, Handlebars, etc.) and the engine
**interprets it as template code**, not data. Since many engines expose access to
language objects, SSTI usually escalates to **remote code execution (RCE)**.

Key idea: a template is **code**. If the user can write part of the template (not
just fill variables), they can write **logic** the server executes.
Classification: **CWE-1336** (Server-Side Template Injection).

## How it happens
The typical mistake is **concatenating** user input into the template instead of
passing it as a **data variable**:

```js
// BAD: the name becomes part of the template → SSTI
res.send(ejs.render(`<h1>Hello ${userInput}</h1>`))

// GOOD: the name is data, the template is fixed
res.send(ejs.render("<h1>Hello <%= name %></h1>", { name: userInput }))
```

Another path (the **FileLeak** one): a viewer that **renders as a template** a file
whose content the user controls (a saved "note"), instead of showing it as text.

## How to detect it
1. **Math probe:** send `${7*7}`, `{{7*7}}`, `<%= 7*7 %>`, `#{7*7}`.
2. If the response shows **`49`** instead of the literal text, the engine
   evaluates the expression → injection.
3. **Identify the engine** by which syntax works (`{{7*7}}` suggests Jinja2/Twig;
   `<%= %>` suggests EJS/ERB; `#{}` suggests others). PortSwigger's decision tree
   helps tell them apart.

Conceptual probe per engine:

```
EJS:     <%= 7*7 %>          or   <% ... %>
Jinja2:  {{ 7*7 }}
Twig:    {{ 7*7 }}
```

## From probe to RCE
Once evaluation is confirmed, find an object that reaches the system:

- **EJS / Node:** `process.mainModule.require('child_process').execSync('id')`.
- **Jinja2 / Python:** walk the class hierarchy
  (`().__class__.__mro__[...]__subclasses__()`) up to `Popen`/`os.system`.

In **FileLeak**, SSTI in the template viewer yields a **shell as the service
user**; from there you **escalate to root** by abusing a privileged worker.

## Impact
RCE with the web process's privileges: read/write files, pivoting, backdoors and,
chained with an escalation, **full host control**.

## Defense
- **Do not render** user content as a template; **separate data from templates**
  and pass input **always as a variable**, never concatenated.
- Enable **autoescape** by default.
- If users really must supply templates, use a **sandboxed engine** / expression
  allow-list (and still distrust it).
- **Least privilege** for the process and isolation (container), to contain the
  impact of an execution.

## References
- PortSwigger Web Security Academy: *Server-side template injection*.
- OWASP WSTG: *Testing for Server-Side Template Injection*. CWE-1336.
- Practice SSTI → RCE on the platform's **FileLeak** machine.

---

## Preguntas de validación

1. **[multiple_choice]**
   - ES: Al enviar `<%= 7*7 %>` (o `{{7*7}}`), ¿qué resultado confirmaría una SSTI?
   - EN: When sending `<%= 7*7 %>` (or `{{7*7}}`), which result would confirm SSTI?
   - [x] La página devuelve `49`  ·  *(EN: the page returns `49`)*
   - [ ] La página muestra el texto `7*7`  ·  *(EN: the page shows the text `7*7`)*
   - [ ] La página responde 404  ·  *(EN: the page returns 404)*

2. **[multiple_choice]**
   - ES: ¿A qué puede escalar una SSTI según el motor de plantillas?
   - EN: What can SSTI escalate to depending on the template engine?
   - [x] Ejecución de código remoto (RCE)  ·  *(EN: Remote Code Execution (RCE))*
   - [ ] Solo a un error visual  ·  *(EN: Only a visual glitch)*
   - [ ] A un redirect inofensivo  ·  *(EN: A harmless redirect)*

3. **[multiple_choice]**
   - ES: ¿Cuál es la causa raíz de una SSTI?
   - EN: What is the root cause of SSTI?
   - [x] Tratar la entrada del usuario como plantilla en vez de como dato  ·  *(EN: Treating user input as a template instead of as data)*
   - [ ] Usar HTTPS en el servidor  ·  *(EN: Using HTTPS on the server)*
   - [ ] Guardar contraseñas con hash  ·  *(EN: Hashing passwords)*

4. **[fill_blank]**
   - ES: El acrónimo de "inyección de plantillas del lado del servidor" es ______.
   - EN: The acronym for "server-side template injection" is ______.
   - **answer:** `SSTI`
