<?php session_start(); ?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Intranet Pacífico — Portal interno</title>
  <link rel="stylesheet" href="/assets/style.css">
</head>
<body>
  <header>
    <a class="brand" href="/index.php">
      <span class="logo">IP</span>
      <span>Intranet Pacífico<small>Comercial Pacífico Ltda.</small></span>
    </a>
    <nav>
      <a href="/index.php">Inicio</a>
      <?php if (!empty($_SESSION['user'])): ?>
        <a href="/panel.php">Mi panel</a>
        <a href="/logout.php">Salir</a>
      <?php else: ?>
        <a href="/login.php">Ingresar</a>
      <?php endif; ?>
    </nav>
  </header>

  <div class="wrap">
    <div class="card hero">
      <span class="eyebrow">Acceso del personal</span>
      <h1>Portal interno de gestión</h1>
      <p>Bienvenido a la intranet de Comercial Pacífico. Desde aquí el personal
         autorizado accede a reportes operativos, documentación y herramientas
         del área de sistemas.</p>
      <?php if (!empty($_SESSION['user'])): ?>
        <p class="msg ok">Sesión activa como <strong><?= htmlspecialchars($_SESSION['user']) ?></strong>.
          Ir a <a href="/panel.php">mi panel</a>.</p>
      <?php else: ?>
        <a class="btn" href="/login.php">Iniciar sesión</a>
      <?php endif; ?>
    </div>

    <div class="grid">
      <div class="tile">
        <div class="ico">📊</div>
        <h3>Reportes operativos</h3>
        <p>Consulta los reportes mensuales de tu área.</p>
      </div>
      <div class="tile">
        <div class="ico">📁</div>
        <h3>Documentación</h3>
        <p>Manuales y procedimientos internos.</p>
      </div>
      <div class="tile">
        <div class="ico">🛠️</div>
        <h3>Soporte TI</h3>
        <p>Herramientas de mantenimiento para el área de sistemas.</p>
      </div>
    </div>
  </div>

  <div class="footer">
    © <?= date('Y') ?> Comercial Pacífico Ltda. — Uso interno. Intranet v2.3.1
  </div>
</body>
</html>
