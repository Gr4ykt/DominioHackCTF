"use client"

import Link from "next/link"
import {
  BookOpen,
  Download,
  FlaskConical,
  Trophy,
  type LucideIcon,
} from "lucide-react"

import { UserAvatar } from "@/components/ui/user-avatar"
import { useSession } from "./session-provider"

const ROLE_LABEL: Record<string, string> = {
  superuser: "Superusuario",
  admin: "Administrador",
  user: "Usuario",
}

const actions: {
  href: string
  label: string
  desc: string
  icon: LucideIcon
  color: string
}[] = [
  {
    href: "/dashboard/labs",
    label: "Laboratorios",
    desc: "Inicia una máquina y captura sus flags.",
    icon: FlaskConical,
    color: "text-emerald-400 bg-emerald-400/10",
  },
  {
    href: "/dashboard/modules",
    label: "Módulos",
    desc: "Teoría y preguntas por categoría.",
    icon: BookOpen,
    color: "text-sky-400 bg-sky-400/10",
  },
  {
    href: "/dashboard/vpn",
    label: "VPN",
    desc: "Descarga tu configuración WireGuard.",
    icon: Download,
    color: "text-violet-400 bg-violet-400/10",
  },
  {
    href: "/dashboard/leaderboard",
    label: "Ranking",
    desc: "Compara tu puntaje con la comunidad.",
    icon: Trophy,
    color: "text-amber-400 bg-amber-400/10",
  },
]

export function DashboardHome() {
  const { user } = useSession()
  const role = user ? (ROLE_LABEL[user.role] ?? user.role) : ""

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/15 via-card to-card p-6 md:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar
              username={user?.username ?? "?"}
              avatarUrl={user?.avatar_url}
              className="size-16 text-xl"
            />
            <div>
              <p className="text-sm text-muted-foreground">Bienvenido de vuelta,</p>
              <p className="text-2xl font-bold tracking-tight">
                {user?.username ?? "…"}
              </p>
              {user ? (
                <span className="mt-1 inline-block rounded-full border border-border bg-background/50 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {role}
                </span>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-background/40 px-6 py-4 text-center">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Puntos
            </p>
            <p className="font-mono text-3xl font-bold text-primary">
              {user?.total_points ?? 0}
            </p>
          </div>
        </div>
      </div>

      {/* Accesos rápidos */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {actions.map(({ href, label, desc, icon: Icon, color }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-accent/40"
          >
            <span
              className={`mb-3 inline-flex size-10 items-center justify-center rounded-lg ${color}`}
            >
              <Icon className="size-5" />
            </span>
            <p className="font-semibold group-hover:text-primary">{label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
