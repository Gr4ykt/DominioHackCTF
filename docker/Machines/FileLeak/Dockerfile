# FileLeak — Máquina vulnerable 2 de DominioHackCTF (dificultad Easy–Medium).
#
# ADVERTENCIA: imagen DELIBERADAMENTE vulnerable (Path Traversal + LFI→SSTI→RCE
# + escalada a root). Pensada EXCLUSIVAMENTE para el laboratorio aislado del
# motor (contenedor efímero bajo gVisor, red bridge sin salida a internet ni
# acceso al host). NO exponer en una red real ni usar fuera del lab.
#
# Un único contenedor: Node.js + Express + EJS. La app corre como usuario SIN
# privilegios (appuser); un worker de mantenimiento corre como root.

FROM node:20-bookworm-slim

# Herramientas mínimas para la fase de enumeración/escalada (bash y runuser ya
# vienen en la base; procps aporta `ps`).
RUN apt-get update \
    && apt-get install -y --no-install-recommends procps \
    && rm -rf /var/lib/apt/lists/*

# Usuario sin privilegios para el servicio web.
RUN useradd -m -s /bin/bash appuser

WORKDIR /opt/docuandes

# Dependencias (express + ejs) antes del código, para cachear la capa.
COPY src/package.json ./package.json
RUN npm install --omit=dev --no-audit --no-fund \
    && npm cache clean --force

# Código y datos de la app (reports/, templates/, .env, server.js).
COPY src/ ./

# Flag de usuario: FUERA de reports/, legible por appuser (path traversal).
COPY flags/user.txt /opt/docuandes/user.txt

# Flag de root: solo root; NO alcanzable por el traversal (appuser sin permisos).
# Se obtiene tras el RCE + escalada vía el worker.
COPY flags/root.txt /root/root.txt

# Worker de mantenimiento (root).
COPY scripts/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh \
    # Directorios escribibles por appuser: notas (para el SSTI) y tasks (escalada).
    && mkdir -p /opt/docuandes/data/notes /opt/docuandes/tasks \
    && chown -R appuser:appuser /opt/docuandes \
    && chmod 644 /opt/docuandes/user.txt \
    # La flag de root queda solo para root.
    && chown root:root /root/root.txt \
    && chmod 600 /root/root.txt

EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
