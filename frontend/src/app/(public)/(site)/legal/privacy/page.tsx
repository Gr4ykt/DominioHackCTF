export const metadata = {
  title: "Política de Privacidad — DominioHackCTF",
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:py-24">
      <p className="font-mono text-sm text-primary">$ cat privacy.md</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Política de Privacidad
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Última actualización: 7 de diciembre de 2026
      </p>

      <div className="mt-10 space-y-10 text-muted-foreground [&_h2]:text-foreground [&_h2]:font-semibold [&_h2]:text-xl [&_h2]:mb-3 [&_p]:leading-relaxed [&_li]:leading-relaxed">
        <section>
          <h2>1. Responsable del tratamiento</h2>
          <p>
            DominioHackCTF es un proyecto de título académico, desarrollado de
            forma independiente. El responsable del tratamiento de los datos
            personales recopilados a través de la Plataforma es su
            desarrollador, identificado en la sección &quot;Acerca de&quot;.
          </p>
        </section>

        <section>
          <h2>2. Datos que se recopilan</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-foreground">Datos de cuenta:</strong>{" "}
              correo electrónico, nombre de usuario y contraseña. La contraseña
              se almacena mediante una función de hash (bcrypt), nunca en texto
              plano ni de forma recuperable.
            </li>
            <li>
              <strong className="text-foreground">
                Inicio de sesión con Google:
              </strong>{" "}
              si eliges registrarte o ingresar con Google, se recibe tu correo
              electrónico y un identificador de cuenta de Google. La Plataforma
              no recibe ni almacena tu contraseña de Google.
            </li>
            <li>
              <strong className="text-foreground">Datos de progreso:</strong>{" "}
              módulos completados, laboratorios resueltos, flags obtenidas,
              intentos de envío de flags y puntaje acumulado.
            </li>
            <li>
              <strong className="text-foreground">
                Datos técnicos y de seguridad:
              </strong>{" "}
              dirección IP, marcas de tiempo y eventos de actividad dentro de la
              Plataforma (por ejemplo, inicios de sesión, intentos fallidos,
              inicio y término de laboratorios), registrados de forma
              estructurada con fines de seguridad operacional y auditoría.
            </li>
            <li>
              <strong className="text-foreground">Configuración de VPN:</strong>{" "}
              para tu conexión WireGuard personal, la Plataforma conserva
              únicamente tu{" "}
              <strong className="text-foreground">clave pública</strong> y la
              dirección IP asignada dentro de la VPN. La{" "}
              <strong className="text-foreground">
                clave privada no se almacena
              </strong>
              : se genera al momento de la descarga y solo existe en el archivo
              de configuración que recibes. Cada nueva descarga genera un par de
              claves nuevo e invalida el anterior.
            </li>
          </ul>
        </section>

        <section>
          <h2>3. Finalidad del tratamiento</h2>
          <p>Los datos se utilizan exclusivamente para:</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>
              permitir el registro, la autenticación y el funcionamiento de tu
              cuenta;
            </li>
            <li>
              registrar tu progreso académico dentro de la Plataforma, incluido
              el ranking público por puntaje;
            </li>
            <li>generar el acceso aislado a los laboratorios mediante VPN; y</li>
            <li>
              detectar y prevenir actividades anómalas o abusivas dentro del
              sistema.
            </li>
          </ol>
        </section>

        <section>
          <h2>4. Base legal</h2>
          <p>
            El tratamiento de tus datos se basa en tu consentimiento, otorgado
            al momento de crear una cuenta en la Plataforma, en los términos de
            la Ley N.º 19.628 sobre Protección de la Vida Privada.
          </p>
        </section>

        <section>
          <h2>5. Conservación de los datos</h2>
          <p>
            Tus datos de cuenta y progreso se conservan mientras tu cuenta
            permanezca activa. Los registros técnicos de seguridad se conservan
            por un plazo máximo de{" "}
            <strong className="text-foreground">12 meses</strong>, tras el cual
            son eliminados o anonimizados.
          </p>
        </section>

        <section>
          <h2>6. Proveedores de infraestructura</h2>
          <p>
            Los datos no se venden ni se comparten con fines comerciales o
            publicitarios. Para operar, la Plataforma utiliza los siguientes
            proveedores, que tratan los datos únicamente por cuenta de la
            Plataforma y para prestar el servicio:
          </p>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              <strong className="text-foreground">
                Amazon Web Services (AWS):
              </strong>{" "}
              servidores y base de datos principal (cuentas, progreso,
              configuración de VPN).
            </li>
            <li>
              <strong className="text-foreground">MongoDB Atlas:</strong>{" "}
              almacenamiento de registros de actividad y eventos de seguridad.
            </li>
            <li>
              <strong className="text-foreground">Google:</strong> únicamente si
              utilizas el inicio de sesión con Google.
            </li>
          </ul>
          <p className="mt-3">
            Los datos no se comparten con otros terceros, salvo obligación
            legal.
          </p>
        </section>

        <section>
          <h2>7. Tus derechos</h2>
          <p>
            De acuerdo con la legislación chilena, puedes ejercer tus derechos
            de acceso, rectificación, cancelación y oposición (derechos ARCO)
            sobre tus datos personales, incluida la eliminación de tu cuenta y
            de la información asociada a ella, contactando a través de los
            canales indicados en la sección &quot;Acerca de&quot;.
          </p>
        </section>

        <section>
          <h2>8. Cookies y almacenamiento en el navegador</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-foreground">Cookie de sesión:</strong> la
              Plataforma utiliza una única cookie propia y funcional (
              <code className="font-mono">dhctf_refresh</code>) para mantener tu
              sesión iniciada. Es <code className="font-mono">httpOnly</code> (no
              accesible desde JavaScript), se envía solo por conexiones seguras y
              se renueva en cada uso.
            </li>
            <li>
              <strong className="text-foreground">Token de acceso:</strong> se
              mantiene únicamente en la memoria de la página mientras la usas; no
              se guarda en el almacenamiento del navegador.
            </li>
            <li>
              <strong className="text-foreground">Almacenamiento local:</strong>{" "}
              se usa solo para recordar tu preferencia de tema (claro/oscuro).
            </li>
          </ul>
          <p className="mt-3">
            No se utilizan cookies de seguimiento, publicitarias ni de terceros.
          </p>
        </section>

        <section>
          <h2>9. Seguridad de la información</h2>
          <p>
            Se aplican medidas técnicas razonables para proteger tus datos,
            entre ellas: contraseñas y flags almacenadas mediante hash;
            conexiones cifradas (TLS); sesiones con rotación de credenciales y
            revocación inmediata de cuentas desactivadas; limitación de intentos
            en el inicio de sesión; laboratorios ejecutados en contenedores
            aislados, cada uno en una red independiente{" "}
            <strong className="text-foreground">por sesión</strong> y accesible
            solo mediante tu VPN personal; y registro estructurado de eventos de
            seguridad. Ninguna plataforma puede garantizar seguridad absoluta.
          </p>
        </section>

        <section>
          <h2>10. Menores de edad</h2>
          <p>
            La Plataforma no está dirigida a menores de 14 años. Los usuarios
            entre 14 y 18 años deben contar con autorización de su madre, padre
            o tutor legal.
          </p>
        </section>

        <section>
          <h2>11. Cambios a esta política</h2>
          <p>
            Esta política puede actualizarse en cualquier momento. Los cambios
            relevantes se reflejarán en la fecha de última actualización
            indicada al inicio de este documento.
          </p>
        </section>

        <section>
          <h2>12. Contacto</h2>
          <p>
            Para consultas o solicitudes relacionadas con tus datos personales,
            puedes contactar a través de los canales indicados en la sección
            &quot;Acerca de&quot; de la Plataforma.
          </p>
        </section>
      </div>
    </main>
  )
}
