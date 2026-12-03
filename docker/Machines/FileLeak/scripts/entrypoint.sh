#!/bin/bash
# Arranca el worker de mantenimiento (como ROOT) y luego la app web SIN
# privilegios (appuser). Contenedor efímero: estado limpio en cada arranque.
set -e

APP_DIR=/opt/docuandes
TASKS_DIR="$APP_DIR/tasks"

# -----------------------------------------------------------------------------
# Worker de mantenimiento — CORRE COMO ROOT (antipatrón deliberado del lab).
# Ejecuta como root cualquier script *.sh que aparezca en tasks/, un directorio
# ESCRIBIBLE por appuser. Es la vía de escalada: con RCE como appuser, el
# atacante deja aquí un script y el worker lo ejecuta como root.
# -----------------------------------------------------------------------------
(
  while true; do
    for f in "$TASKS_DIR"/*.sh; do
      [ -e "$f" ] || continue
      bash "$f" >"$f.out" 2>&1 || true
      rm -f "$f"
    done
    sleep 2
  done
) &

echo "FileLeak (DocuAndes): worker de mantenimiento activo. Iniciando app web como appuser."

# La aplicación web corre sin privilegios: el path traversal por sí solo no
# alcanza los archivos de root.
exec runuser -u appuser -- node "$APP_DIR/server.js"
