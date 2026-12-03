import { MobileGate } from "@/components/dashboard/mobile-gate"
import { SessionProvider } from "@/components/dashboard/session-provider"
import { DashboardSidebar } from "@/components/dashboard/sidebar"
import { DashboardTopbar } from "@/components/dashboard/topbar"

// Sin cookie de sesión, `src/proxy.ts` redirige antes de llegar aquí;
// SessionProvider valida la sesión contra la API y carga el usuario.
export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <SessionProvider>
      {/* Bloqueo de móvil: cubre todo si se detecta teléfono/pantalla angosta. */}
      <MobileGate />
      <div className="flex min-h-screen flex-1 flex-col bg-background font-sans md:flex-row">
        <DashboardSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardTopbar />
          <main className="flex-1 px-4 py-6 md:px-6">
            {/* Contenedor centrado con ancho máximo: cómodo en pantallas anchas,
                sin pegarse a la izquierda ni ocupar el 100%. */}
            <div className="mx-auto w-full max-w-6xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SessionProvider>
  )
}
