# ScriptNest — Máquina vulnerable 3 de DominioHackCTF (Medium–Hard).
#
# ADVERTENCIA: imagen DELIBERADAMENTE vulnerable (Broken Access Control +
# RCE por sandbox escape en Python + escalada por capability cap_setuid).
# Pensada EXCLUSIVAMENTE para el laboratorio aislado del motor (contenedor
# efímero bajo gVisor, red bridge sin salida a internet ni acceso al host).
# NO exponer en una red real ni usar fuera del lab.
#
# Un único contenedor: Python 3 + Flask. El servicio web corre como usuario SIN
# privilegios (web). El privesc es del sistema: un binario con cap_setuid+ep
# (gVisor SÍ honra file-capabilities, al contrario que el bit setuid — H-26).

FROM python:3.12-slim

# Herramientas para la fase de enumeración/escalada: getcap/setcap (libcap2-bin)
# y ps (procps). bash y su ya vienen en la base Debian.
RUN apt-get update \
    && apt-get install -y --no-install-recommends libcap2-bin procps \
    && rm -rf /var/lib/apt/lists/*

# Usuario sin privilegios para el servicio web.
RUN useradd -m -s /bin/bash web

WORKDIR /opt/scriptnest

# Dependencias antes del código (cachea la capa).
COPY src/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Código de la app (app.py + templates/).
COPY src/ ./

# Binario de "mantenimiento" = copia del intérprete Python. En el entrypoint se le
# asigna cap_setuid+ep (objetivo del privesc, descubrible con `getcap -r /`).
RUN cp "$(readlink -f "$(command -v python3)")" /usr/local/bin/sn-maint

# Flags: user.txt legible por web (tras el RCE); root.txt solo root (tras el privesc).
COPY flags/user.txt /home/web/user.txt
COPY flags/root.txt /root/root.txt

COPY scripts/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh \
    && chown web:web /home/web/user.txt && chmod 644 /home/web/user.txt \
    && chown root:root /root/root.txt && chmod 600 /root/root.txt \
    && chown -R web:web /opt/scriptnest

EXPOSE 5000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
