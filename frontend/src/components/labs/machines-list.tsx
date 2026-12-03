"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Circle, Flag, FlaskConical, Play, Trophy } from "lucide-react"

import { getApiErrorMessage, labs, machines, type LabStatus, type Machine } from "@/lib/api"
import { DifficultyBadge } from "./difficulty-badge"

export function MachinesList() {
  const [items, setItems] = useState<Machine[] | null>(null)
  const [lab, setLab] = useState<LabStatus | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([machines.list(), labs.status()])
      .then(([m, s]) => {
        if (!active) return
        setItems(m)
        setLab(s)
      })
      .catch((e) => active && setError(getApiErrorMessage(e)))
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return <p role="alert" className="text-sm text-destructive">{error}</p>
  }
  if (!items) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-xl border border-border bg-accent/30" />
        ))}
      </div>
    )
  }
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 py-16 text-center">
        <FlaskConical className="mb-3 size-10 text-muted-foreground/50" />
        <p className="font-medium">Aún no hay máquinas disponibles</p>
        <p className="mt-1 text-sm text-muted-foreground">
          El administrador publicará laboratorios pronto.
        </p>
      </div>
    )
  }

  const activeSlug = lab && lab.status !== "none" ? lab.machine_slug : null
  const solved = items.filter((m) => m.progress.is_complete).length
  const flags = items.reduce(
    (n, m) =>
      n +
      (m.progress.user_flag_obtained ? 1 : 0) +
      (m.progress.root_flag_obtained ? 1 : 0),
    0,
  )

  return (
    <div className="space-y-5">
      {/* Franja resumen */}
      <div className="grid grid-cols-3 gap-3">
        <SummaryStat icon={FlaskConical} label="Disponibles" value={String(items.length)} accent="text-primary bg-primary/10" />
        <SummaryStat icon={Trophy} label="Resueltas" value={`${solved}/${items.length}`} accent="text-emerald-400 bg-emerald-400/10" />
        <SummaryStat icon={Flag} label="Flags" value={`${flags}/${items.length * 2}`} accent="text-rose-400 bg-rose-400/10" />
      </div>

      {/* Grilla de máquinas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => {
          const isActive = m.slug === activeSlug
          return (
            <Link
              key={m.id}
              href={`/dashboard/labs/${m.slug}`}
              className={`group relative flex flex-col gap-3 overflow-hidden rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 ${
                isActive ? "border-primary/60" : "border-border"
              }`}
            >
              {isActive ? (
                <span className="absolute inset-x-0 top-0 h-0.5 bg-primary" />
              ) : null}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FlaskConical className="size-5" />
                  </span>
                  <div>
                    <span className="font-medium group-hover:text-primary">{m.name}</span>
                    <p className="text-xs text-muted-foreground">{m.category}</p>
                  </div>
                </div>
                {m.progress.is_complete ? (
                  <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
                ) : null}
              </div>

              <p className="line-clamp-2 text-sm text-muted-foreground">
                {m.description}
              </p>

              <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-3">
                <div className="flex items-center gap-2">
                  <DifficultyBadge difficulty={m.difficulty} />
                  <span className="text-xs font-medium text-muted-foreground">
                    {m.points} pts
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FlagMark label="user" done={m.progress.user_flag_obtained} />
                  <FlagMark label="root" done={m.progress.root_flag_obtained} />
                </div>
              </div>

              {isActive ? (
                <span className="flex items-center gap-1 text-xs font-medium text-primary">
                  <Play className="size-3" /> Laboratorio activo
                </span>
              ) : null}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function SummaryStat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof FlaskConical
  label: string
  value: string
  accent: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
      <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg ${accent}`}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-muted-foreground">{label}</p>
        <p className="font-mono text-lg font-bold leading-tight">{value}</p>
      </div>
    </div>
  )
}

function FlagMark({ label, done }: { label: string; done: boolean }) {
  return (
    <span className="flex items-center gap-1" title={`Flag ${label}`}>
      {done ? (
        <CheckCircle2 className="size-3 text-emerald-500" />
      ) : (
        <Circle className="size-3" />
      )}
      {label}
    </span>
  )
}
