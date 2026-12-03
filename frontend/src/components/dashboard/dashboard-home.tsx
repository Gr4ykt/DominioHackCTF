"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  BookOpen,
  Check,
  Download,
  FlaskConical,
  Flag,
  Minus,
  ServerCog,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react"

import { users } from "@/lib/api"
import type { UserProgress } from "@/lib/api/types"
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

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: LucideIcon
  label: string
  value: string
  sub?: string
  accent: string
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <span
          className={`inline-flex size-8 items-center justify-center rounded-lg ${accent}`}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-2 font-mono text-2xl font-bold">{value}</p>
      {sub ? <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p> : null}
    </div>
  )
}

/** Marca de flag obtenida / pendiente. */
function FlagMark({ got }: { got: boolean }) {
  return got ? (
    <span className="inline-flex items-center gap-1 text-emerald-400">
      <Check className="size-3.5" /> Sí
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-muted-foreground/60">
      <Minus className="size-3.5" /> —
    </span>
  )
}

export function DashboardHome() {
  const { user } = useSession()
  const role = user ? (ROLE_LABEL[user.role] ?? user.role) : ""

  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [rank, setRank] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const id = user?.id
    if (!id) return
    // `loading` ya inicia en true; los setState posteriores van en callbacks.
    let cancel = false
    Promise.all([
      users.progress(id),
      users.leaderboard(1, 100).catch(() => null),
    ])
      .then(([prog, board]) => {
        if (cancel) return
        setProgress(prog)
        const me = board?.items.find((i) => i.id === id)
        setRank(me ? me.rank : null)
      })
      .catch(() => {
        /* el panel muestra ceros si falla la carga */
      })
      .finally(() => {
        if (!cancel) setLoading(false)
      })
    return () => {
      cancel = true
    }
  }, [user?.id])

  const machines = progress?.machines ?? []
  const modules = progress?.modules ?? []
  const machinesSolved = machines.filter((m) => m.is_complete).length
  const flagsCaptured = machines.reduce(
    (n, m) => n + (m.user_flag ? 1 : 0) + (m.root_flag ? 1 : 0),
    0,
  )
  const machinesTotal = progress?.machines_total ?? machines.length
  const modulesDone = modules.filter((m) => m.is_complete).length
  const modulesTotal = progress?.modules_total ?? modules.length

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

          <div className="flex gap-3">
            <div className="rounded-xl border border-border bg-background/40 px-6 py-4 text-center">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Puntos
              </p>
              <p className="font-mono text-3xl font-bold text-primary">
                {user?.total_points ?? 0}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/40 px-6 py-4 text-center">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Ranking
              </p>
              <p className="font-mono text-3xl font-bold">
                {rank ? `#${rank}` : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Métricas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Target}
          label="Puntos totales"
          value={String(progress?.total_points ?? user?.total_points ?? 0)}
          accent="text-primary bg-primary/10"
        />
        <StatCard
          icon={ServerCog}
          label="Máquinas resueltas"
          value={`${machinesSolved}/${machinesTotal}`}
          sub="Completas al 100%"
          accent="text-emerald-400 bg-emerald-400/10"
        />
        <StatCard
          icon={Flag}
          label="Flags capturadas"
          value={`${flagsCaptured}/${machinesTotal * 2}`}
          sub="user + root"
          accent="text-rose-400 bg-rose-400/10"
        />
        <StatCard
          icon={BookOpen}
          label="Módulos completados"
          value={`${modulesDone}/${modulesTotal}`}
          accent="text-sky-400 bg-sky-400/10"
        />
      </div>

      {/* Progreso por máquina + módulos */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Máquinas */}
        <div className="rounded-xl border border-border bg-card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <h2 className="font-semibold">Progreso por máquina</h2>
            <Link
              href="/dashboard/labs"
              className="text-xs font-medium text-primary hover:underline"
            >
              Ver labs
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2 p-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-accent/40" />
              ))}
            </div>
          ) : machines.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">
              Aún no has iniciado ninguna máquina.{" "}
              <Link href="/dashboard/labs" className="text-primary hover:underline">
                Elige una
              </Link>{" "}
              para empezar.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="px-5 py-2 font-medium">Máquina</th>
                    <th className="px-3 py-2 font-medium">Flag user</th>
                    <th className="px-3 py-2 font-medium">Flag root</th>
                    <th className="px-5 py-2 text-right font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {machines.map((m) => (
                    <tr
                      key={m.slug}
                      className="border-b border-border/50 last:border-0"
                    >
                      <td className="px-5 py-2.5 font-medium">{m.name}</td>
                      <td className="px-3 py-2.5">
                        <FlagMark got={m.user_flag} />
                      </td>
                      <td className="px-3 py-2.5">
                        <FlagMark got={m.root_flag} />
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        {m.is_complete ? (
                          <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                            Completa
                          </span>
                        ) : m.user_flag || m.root_flag ? (
                          <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-xs font-medium text-amber-400">
                            En progreso
                          </span>
                        ) : (
                          <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-muted-foreground">
                            Sin iniciar
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Módulos */}
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <h2 className="font-semibold">Módulos</h2>
            <Link
              href="/dashboard/modules"
              className="text-xs font-medium text-primary hover:underline"
            >
              Ver todos
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2 p-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-accent/40" />
              ))}
            </div>
          ) : modules.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">
              No hay módulos disponibles todavía.
            </p>
          ) : (
            <ul className="divide-y divide-border/50">
              {modules.map((m) => (
                <li
                  key={`${m.category}-${m.title}`}
                  className="flex items-center justify-between gap-2 px-5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{m.category}</p>
                  </div>
                  {m.is_complete ? (
                    <span className="shrink-0 rounded-full bg-emerald-400/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                      ✓ {m.score}
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-muted-foreground">
                      Pendiente
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Accesos rápidos */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Accesos rápidos
        </h2>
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
    </div>
  )
}
