// =============================================================================
// FileLeak — Máquina vulnerable 2 de DominioHackCTF (Easy–Medium).
// Gestor documental interno (ficticio "DocuAndes"), Node.js + Express + EJS.
//
//   VULN 1 — Path Traversal en  GET /download?file=...
//            Sirve archivos del directorio de reportes sin validar la ruta.
//            Lectura arbitraria como el usuario del servicio (appuser):
//            ../user.txt (flag user), ../server.js (fuente), ../.env, /etc/passwd.
//
//   VULN 2 — LFI -> SSTI -> RCE
//            POST /notes            guarda una "nota" con el contenido del usuario.
//            GET  /templates/preview?name=...  carga el archivo y lo INTERPRETA
//            con EJS. Al renderizar una nota controlada por el atacante
//            (?name=../data/notes/<id>) se ejecuta código => RCE como appuser.
//            Desde ahí: reverse shell y escalada vía el worker root (ver entrypoint).
//
// Entorno DELIBERADAMENTE vulnerable, solo para el laboratorio aislado (gVisor,
// red bridge sin salida). NO exponer en una red real.
// =============================================================================
const express = require('express');
const ejs = require('ejs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

const PORT = process.env.PORT || 3000;
const REPORTS_DIR = path.join(__dirname, 'reports');
const TEMPLATES_DIR = path.join(__dirname, 'templates');
const NOTES_DIR = path.join(__dirname, 'data', 'notes');

const CSS = `
:root{--bg:#0a0d13;--surface:#141a26;--surface2:#1b2535;--border:#26324a;--text:#e7ecf3;--muted:#8b9ab1;--accent:#38bdf8;--accent2:#34d399}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--text);line-height:1.55;background:radial-gradient(1100px 480px at 85% -10%,#15243b 0%,var(--bg) 55%)}
header{display:flex;align-items:center;gap:1rem;padding:.9rem 1.5rem;background:rgba(20,26,38,.92);border-bottom:1px solid var(--border);position:sticky;top:0}
.brand{display:inline-flex;align-items:center;gap:.6rem;font-weight:700;color:#fff;text-decoration:none}
.brand .logo{display:grid;place-items:center;width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#04121f;font-weight:800}
.brand small{display:block;font-weight:400;color:var(--muted);font-size:.7rem}
header nav{margin-left:auto;display:flex;gap:.4rem}
header nav a{color:var(--muted);text-decoration:none;padding:.4rem .7rem;border-radius:7px;font-size:.9rem}
header nav a:hover{background:var(--surface2);color:#fff}
.wrap{max-width:860px;margin:2rem auto;padding:0 1rem}
.card{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:1.5rem;box-shadow:0 10px 30px -22px #000}
.card+.card{margin-top:1.25rem}
h1,h2,h3{color:#fff;margin-top:0}
a{color:var(--accent)}
.muted{color:var(--muted)}
.eyebrow{display:inline-block;text-transform:uppercase;letter-spacing:1.4px;font-size:.72rem;color:var(--accent2);margin-bottom:.4rem}
table.data{width:100%;border-collapse:collapse;margin-top:.75rem;font-size:.9rem}
table.data th,table.data td{text-align:left;padding:.6rem .7rem;border-bottom:1px solid var(--border)}
table.data th{color:var(--muted);background:var(--surface2)}
table.data tr:last-child td{border-bottom:0}
.tpl{background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:1rem;white-space:pre-wrap;font-family:ui-monospace,"Cascadia Code",monospace;font-size:.86rem;overflow-x:auto}
.footer{max-width:860px;margin:2.5rem auto 1.5rem;padding:1rem 1rem 0;color:var(--muted);font-size:.8rem;border-top:1px solid var(--border)}
`;

function page(title, body) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><style>${CSS}</style></head>
<body>
<header>
  <a class="brand" href="/"><span class="logo">DA</span><span>DocuAndes<small>Gestor documental interno</small></span></a>
  <nav><a href="/">Inicio</a></nav>
</header>
<main class="wrap">${body}</main>
<footer class="footer">© ${new Date().getFullYear()} DocuAndes — Uso interno. Servicio documental v1.4.0</footer>
</body></html>`;
}

// ---- Portada: lista de reportes descargables (entrada a la VULN 1) ----
app.get('/', (_req, res) => {
  let rows = '';
  try {
    for (const f of fs.readdirSync(REPORTS_DIR)) {
      rows += `<tr><td>${f}</td><td><a href="/download?file=${encodeURIComponent(f)}">Descargar</a></td></tr>`;
    }
  } catch { /* sin reportes */ }
  res.send(page('DocuAndes — Reportes', `
    <div class="card">
      <span class="eyebrow">Repositorio de reportes</span>
      <h1>Reportes disponibles</h1>
      <p class="muted">Documentos publicados por las áreas de la empresa. Descarga el reporte que necesites.</p>
      <table class="data"><tr><th>Archivo</th><th></th></tr>${rows}</table>
    </div>`));
});

// ---- VULN 1 — Path Traversal en la descarga de reportes ----
app.get('/download', (req, res) => {
  const file = String(req.query.file || '');
  // path.join colapsa las secuencias ../ => se puede salir de REPORTS_DIR y
  // leer archivos arbitrarios (con los permisos de appuser). No se valida nada.
  const target = path.join(REPORTS_DIR, file);
  fs.readFile(target, (err, data) => {
    if (err) {
      res.status(404).send(page('No encontrado', '<div class="card"><p>Archivo no encontrado.</p></div>'));
      return;
    }
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${path.basename(target)}"`);
    res.send(data);
  });
});

// ---- VULN 2a — Guardado de notas (contenido controlado por el usuario) ----
// No está enlazado en la UI; se descubre leyendo el código fuente vía la VULN 1.
app.post('/notes', (req, res) => {
  const content = String((req.body && req.body.content) || '');
  const id = crypto.randomBytes(6).toString('hex');
  try {
    fs.mkdirSync(NOTES_DIR, { recursive: true });
    fs.writeFileSync(path.join(NOTES_DIR, id), content);
  } catch (e) {
    res.status(500).json({ error: 'No se pudo guardar la nota' });
    return;
  }
  // La nota se puede previsualizar en /templates/preview?name=../data/notes/<id>
  res.json({ id, preview: `/templates/preview?name=../data/notes/${id}` });
});

// ---- VULN 2b — LFI + SSTI: el visor INTERPRETA la plantilla con EJS ----
// Renderizar una nota controlada por el atacante ejecuta su código => RCE.
app.get('/templates/preview', (req, res) => {
  const name = String(req.query.name || 'bienvenida');
  const target = path.join(TEMPLATES_DIR, name); // sin validar => traversal/LFI
  fs.readFile(target, 'utf8', (err, content) => {
    if (err) {
      res.status(404).send(page('Plantilla', '<div class="card"><p>Plantilla no encontrada.</p></div>'));
      return;
    }
    let rendered;
    try {
      rendered = ejs.render(content); // <-- interpreta la plantilla (SSTI)
    } catch (e) {
      rendered = `Error al renderizar la plantilla: ${e.message}`;
    }
    res.send(page('Vista de plantilla', `
      <div class="card">
        <span class="eyebrow">Visor de plantillas</span>
        <h2>${name}</h2>
        <div class="tpl">${rendered}</div>
      </div>`));
  });
});

app.listen(PORT, () => console.log(`FileLeak (DocuAndes) escuchando en :${PORT}`));
