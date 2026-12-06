"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { BookOpen, CheckCircle2, GraduationCap } from "lucide-react"

import { getApiErrorMessage, modules, type UserModuleListItem } from "@/lib/api"

export function ModulesList() {
  const [items, setItems] = useState<UserModuleListItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    modules
      .list()
      .then((m) => active && setItems(m))
      .catch((e) => active && setError(getApiErrorMessage(e)))
    return () => {
      active = false
    }
  }, [])

  if (error) return <p role="alert" className="text-sm text-destructive">{error}</p>
  if (!items) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-xl border border-border bg-accent/30" />
        ))}
      </div>
    )
  }
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 py-16 text-center">
        <BookOpen className="mb-3 size-10 text-muted-foreground/50" />
        <p className="font-medium">Aún no hay módulos publicados</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Pronto habrá contenido teórico por categoría.
        </p>
      </div>
    )
  }

  const done = items.filter((m) => m.is_complete).length

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Franja resumen */}
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-500">
          <GraduationCap className="size-5" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-medium">Tu avance teórico</p>
          <p className="text-xs text-muted-foreground">
            {done} de {items.length} módulos completados
          </p>
        </div>
        <p className="font-mono text-2xl font-bold text-sky-500">
          {items.length ? Math.round((done / items.length) * 100) : 0}%
        </p>
      </div>

      {/* Grilla de módulos */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => {
          const pct =
            m.total_questions > 0
              ? Math.round((m.score / m.total_questions) * 100)
              : 0
          return (
            <Link
              key={m.id}
              href={`/dashboard/modules/${m.slug}`}
              className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-sky-500/10 text-sky-500">
                    <BookOpen className="size-5" />
                  </span>
                  <div>
                    <span className="font-medium group-hover:text-primary">{m.title}</span>
                    <p className="text-xs text-muted-foreground">{m.category}</p>
                  </div>
                </div>
                {m.is_complete ? (
                  <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
                ) : null}
              </div>

              <div className="mt-auto">
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {m.total_questions > 0
                      ? `${m.score}/${m.total_questions} correctas`
                      : "Sin preguntas"}
                  </span>
                  {m.total_questions > 0 ? <span>{pct}%</span> : null}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-accent">
                  <div
                    className={`h-full rounded-full transition-all ${
                      m.is_complete ? "bg-emerald-500" : "bg-sky-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
