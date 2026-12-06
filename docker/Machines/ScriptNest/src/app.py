"""
ScriptNest — máquina vulnerable 3 de DominioHackCTF.

ADVERTENCIA: aplicación DELIBERADAMENTE vulnerable con fines educativos.
Vulnerabilidades intencionales:
  1. Broken Access Control (mass-assignment) en POST /profile → is_admin 0→1.
  2. RCE por sandbox escape en el ejecutor de /admin (eval con builtins vacíos).
El privesc (capability cap_setuid) vive en el sistema, no aquí.

Pensada EXCLUSIVAMENTE para el laboratorio aislado (contenedor efímero bajo gVisor,
red bridge sin salida a internet ni acceso al host). NO exponer en una red real.
"""

import os
import secrets
import sqlite3

from flask import (
    Flask,
    flash,
    g,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from werkzeug.security import check_password_hash, generate_password_hash

DB_PATH = os.environ.get("SCRIPTNEST_DB", "/tmp/scriptnest.db")

# Columnas reales de la tabla users. El fallo de mass-assignment nace de aplicar
# a ciegas los campos del formulario que coincidan con una de estas columnas,
# incluida is_admin (la UI solo muestra display_name/email).
USER_COLUMNS = {"display_name", "email", "is_admin"}

# "Sandbox" del ejecutor: eval con builtins vacíos + lista negra de subcadenas.
# Bloquea las vías directas y las variantes más comunes/copiadas (incluida la que
# usa ['system'] y la ofuscación con getattr/__mro__/lambda), de modo que el
# escape obliga a la técnica por jerarquía de clases:
#   __subclasses__ -> __globals__ -> popen(...).read()
# NO bloquea popen/__globals__/__bases__/__subclasses__/__init__: son justo el
# camino previsto. El escape real sigue siendo que eval corre con builtins vacíos.
BLOCKLIST = [
    "import", "subprocess", "eval", "exec", "compile",
    "system", "os.", "__builtins__", "getattr", "setattr",
    "__mro__", "lambda", "breakpoint",
]

app = Flask(__name__)
app.secret_key = secrets.token_hex(32)


# --------------------------- base de datos ---------------------------
def get_db():
    db = getattr(g, "_db", None)
    if db is None:
        db = g._db = sqlite3.connect(DB_PATH)
        db.row_factory = sqlite3.Row
    return db


@app.teardown_appcontext
def _close_db(_exc):
    db = getattr(g, "_db", None)
    if db is not None:
        db.close()


def init_db():
    db = sqlite3.connect(DB_PATH)
    db.execute(
        """CREATE TABLE IF NOT EXISTS users (
            id            INTEGER PRIMARY KEY AUTOINCREMENT,
            username      TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            display_name  TEXT NOT NULL DEFAULT '',
            email         TEXT NOT NULL DEFAULT '',
            is_admin      INTEGER NOT NULL DEFAULT 0
        )"""
    )
    db.commit()
    db.close()


def current_user():
    uid = session.get("uid")
    if not uid:
        return None
    return get_db().execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()


# --------------------------- rutas ---------------------------
@app.route("/")
def index():
    return redirect(url_for("dashboard" if session.get("uid") else "login"))


@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = (request.form.get("username") or "").strip()
        password = request.form.get("password") or ""
        if not username or not password:
            flash("Usuario y contraseña son obligatorios.")
            return render_template("register.html")
        db = get_db()
        exists = db.execute(
            "SELECT 1 FROM users WHERE username = ?", (username,)
        ).fetchone()
        if exists:
            flash("Ese usuario ya existe.")
            return render_template("register.html")
        db.execute(
            "INSERT INTO users (username, password_hash, display_name) VALUES (?, ?, ?)",
            (username, generate_password_hash(password), username),
        )
        db.commit()
        flash("Cuenta creada. Inicia sesión.")
        return redirect(url_for("login"))
    return render_template("register.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = (request.form.get("username") or "").strip()
        password = request.form.get("password") or ""
        row = get_db().execute(
            "SELECT * FROM users WHERE username = ?", (username,)
        ).fetchone()
        if row and check_password_hash(row["password_hash"], password):
            session["uid"] = row["id"]
            return redirect(url_for("dashboard"))
        flash("Credenciales inválidas.")
    return render_template("login.html")


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


@app.route("/dashboard")
def dashboard():
    user = current_user()
    if not user:
        return redirect(url_for("login"))
    return render_template("dashboard.html", user=user)


@app.route("/profile", methods=["GET", "POST"])
def profile():
    user = current_user()
    if not user:
        return redirect(url_for("login"))
    if request.method == "POST":
        db = get_db()
        # VULN (mass-assignment): aplica cualquier campo enviado que sea columna
        # real, sin lista blanca. Enviar is_admin=1 promueve al usuario.
        for key, value in request.form.items():
            if key in USER_COLUMNS:
                db.execute(
                    f"UPDATE users SET {key} = ? WHERE id = ?", (value, user["id"])
                )
        db.commit()
        flash("Perfil actualizado.")
        return redirect(url_for("profile"))
    return render_template("profile.html", user=user)


@app.route("/admin")
def admin():
    user = current_user()
    if not user:
        return redirect(url_for("login"))
    if not user["is_admin"]:
        return render_template("forbidden.html", user=user), 403
    return render_template("admin.html", user=user, code="", result=None)


@app.route("/admin/run", methods=["POST"])
def admin_run():
    user = current_user()
    if not user:
        return redirect(url_for("login"))
    if not user["is_admin"]:
        return render_template("forbidden.html", user=user), 403
    code = request.form.get("code") or ""
    if any(bad in code for bad in BLOCKLIST):
        result = "⛔ Patrón no permitido por el sandbox."
    else:
        try:
            # "Sandbox": builtins vacíos. El escape real es por __subclasses__.
            result = repr(eval(code, {"__builtins__": {}}, {}))  # noqa: S307
        except Exception as exc:  # noqa: BLE001
            result = f"Error: {exc!r}"
    return render_template("admin.html", user=user, code=code, result=result)


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=5000)
