#!/bin/sh
set -e

# Objetivo del privesc: capability sobre el binario de mantenimiento. Se asigna
# en runtime (como root) para garantizar que el xattr security.capability quede
# presente bajo gVisor (verificado en H-26).
setcap cap_setuid+ep /usr/local/bin/sn-maint

# El servicio web corre SIN privilegios (usuario web). La escalada a root NO sale
# de la app, sino del binario con capability del sistema.
exec su web -c 'cd /opt/scriptnest && python3 app.py'
