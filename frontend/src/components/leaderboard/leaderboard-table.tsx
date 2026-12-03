"use client"

import { useEffect, useState } from "react"
import { Trophy } from "lucide-react"

import { useSession } from "@/components/dashboard/session-provider"
import { UserAvatar } from "@/components/ui/user-avatar"
import { getApiErrorMessage, users, type LeaderboardItem } from "@/lib/api"
import { cn } from "cn"

const MEDAL = ["text-yellow-500", "text-zinc-400", "text-amber-700"]

export function LeaderboardTable() {
  const { user } = useSession()
  const [items, setItems] = useState<LeaderboardItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    users
      .leaderboard(1, 50)
      .then((r) => active && setItems(r.items))
      .catch((e) => active && setError(getApiErrorMessage(e)))
    return () => {
      active = false
    }
  }, [])

  if (error) return <p role="alert" className="text-sm text-destructive">{error}</p>
  if (!items) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-accent/30" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl border border-border bg-accent/30" />
      </div>
    )
  }
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 py-16 text-center">
        <Trophy className="mb-3 size-10 text-muted-foreground/50" />
        <p className="font-medium">Todavía no hay puntajes</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Resuelve máquinas y módulos para aparecer en el ranking.
        </p>
      </div>
    )
  }

  const podium = items.slice(0, 3)

  return (
    <div className="space-y-5">
      {/* Podio top-3 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {podium.map((it, i) => {
          const isMe = user?.id === it.id
          return (
            <div
              key={it.id}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border bg-card p-4 text-center",
                i === 0 ? "border-yellow-500/40 sm:-mt-2" : "border-border",
                isMe && "ring-2 ring-primary/40",
              )}
            >
              <div className="flex items-center gap-1 text-sm font-bold">
                <Trophy className={cn("size-4", MEDAL[i])} />#{it.rank}
              </div>
              <UserAvatar
                username={it.username}
                avatarUrl={it.avatar_url}
                className={i === 0 ? "size-14 text-lg" : "size-12"}
              />
              <p className="max-w-full truncate text-sm font-medium">
                {it.username}
                {isMe ? <span className="text-muted-foreground"> (tú)</span> : null}
              </p>
              <p className="font-mono text-lg font-bold text-primary">
                {it.total_points}
                <span className="ml-1 text-xs font-normal text-muted-foreground">pts</span>
              </p>
            </div>
          )
        })}
      </div>

      {/* Tabla completa */}
      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-muted-foreground">
            <tr>
              <th className="w-16 px-4 py-2 font-medium">#</th>
              <th className="px-4 py-2 font-medium">Usuario</th>
              <th className="w-28 px-4 py-2 text-right font-medium">Puntos</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const isMe = user?.id === it.id
              return (
                <tr
                  key={it.id}
                  className={cn(
                    "border-t border-border",
                    isMe && "bg-primary/10 font-medium",
                  )}
                >
                  <td className="px-4 py-2">
                    <span className="inline-flex items-center gap-1">
                      {it.rank <= 3 ? (
                        <Trophy className={cn("size-4", MEDAL[it.rank - 1])} />
                      ) : null}
                      {it.rank}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <span className="flex items-center gap-2">
                      <UserAvatar
                        username={it.username}
                        avatarUrl={it.avatar_url}
                        className="size-7"
                      />
                      <span>
                        {it.username}
                        {isMe ? (
                          <span className="text-muted-foreground"> (tú)</span>
                        ) : null}
                      </span>
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">{it.total_points}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
