"use client"

import { useEffect, useState } from "react"
import { Smartphone, X } from "lucide-react"

const DISMISS_KEY = "dhctf_mobile_notice_dismissed"

/**
 * Aviso para quienes entran desde el teléfono: la plataforma está pensada para
 * escritorio (los labs requieren VPN WireGuard y terminal). Se detecta por
 * user-agent (y ancho de pantalla como respaldo) y se puede descartar.
 */
export function MobileNotice() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return
    } catch {
      /* almacenamiento no disponible: seguimos y mostramos si corresponde */
    }
    const ua = navigator.userAgent || ""
    const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile|BlackBerry/i.test(ua)
    const isNarrow = window.innerWidth < 768
    // Depende de APIs solo-cliente (user-agent/window), por eso va en el efecto
    // y no en el render (evita mismatch de hidratación en SSR).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isMobileUA || isNarrow) setShow(true)
  }, [])

  if (!show) return null

  function dismiss() {
    try {
      localStorage.setItem(DISMISS_KEY, "1")
    } catch {
      /* ignorar si no se puede persistir */
    }
    setShow(false)
  }

  return (
    <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-200">
      <Smartphone className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Mejor desde un computador</p>
        <p className="mt-1 text-sm text-amber-200/80">
          DominioHackCTF está pensado para escritorio: los laboratorios necesitan
          conexión VPN (WireGuard) y herramientas de terminal que el teléfono no
          ofrece. Puedes revisar módulos, ranking y tu perfil desde aquí, pero
          para hackear usa un PC.
        </p>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Cerrar aviso"
        className="shrink-0 rounded-md p-1 text-amber-200/70 hover:bg-amber-500/20 hover:text-amber-100"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
