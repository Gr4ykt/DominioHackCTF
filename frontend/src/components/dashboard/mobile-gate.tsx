"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Monitor } from "lucide-react"

/**
 * Bloqueo de móvil: el dashboard NO está disponible desde el teléfono. Los
 * laboratorios requieren VPN (WireGuard) y herramientas de terminal; la
 * plataforma está pensada para escritorio y para prácticas serias. Si se
 * detecta móvil (user-agent) o pantalla angosta, se cubre toda la pantalla con
 * un bloqueo no descartable.
 */
export function MobileGate() {
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    function check() {
      const ua = navigator.userAgent || ""
      const isMobileUA =
        /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile|BlackBerry/i.test(ua)
      const isNarrow = window.innerWidth < 768
      setBlocked(isMobileUA || isNarrow)
    }
    check()
    window.addEventListener("resize", check)
    return () => window.removeEventListener("resize", check)
  }, [])

  if (!blocked) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background p-6">
      <div className="max-w-sm text-center">
        <span className="mx-auto mb-5 inline-flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Monitor className="size-8" />
        </span>
        <div className="mb-4 flex items-center justify-center gap-2 text-lg font-bold">
          <Image src="/image.png" alt="DominioHackCTF" width={24} height={24} />
          <span>
            DominioHack<span className="text-primary">CTF</span>
          </span>
        </div>
        <h1 className="text-xl font-bold tracking-tight">
          Necesitas un computador
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          El panel de DominioHackCTF no está disponible en dispositivos móviles.
          Los laboratorios requieren conexión VPN (WireGuard) y herramientas de
          terminal, y la plataforma está diseñada para prácticas de hacking en
          equipos de escritorio.
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          Abre esta página desde un PC o notebook para continuar.
        </p>
      </div>
    </div>
  )
}
