"use client"

import { useEffect, useRef, useState } from "react"

import { useSession } from "@/components/dashboard/session-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getApiErrorMessage, mediaUrl, users, type User } from "@/lib/api"

// Debe coincidir con la validación del servidor (AvatarService / multer).
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_BYTES = 4 * 1024 * 1024

export function ProfileForm() {
  const { user, refreshUser } = useSession()
  if (!user) return <p className="text-sm text-muted-foreground">Cargando...</p>
  return (
    <ProfileFormInner key={user.id} user={user} refreshUser={refreshUser} />
  )
}

function ProfileFormInner({
  user,
  refreshUser,
}: {
  user: User
  refreshUser: () => Promise<void>
}) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-border bg-card p-6">
        <AvatarSection user={user} refreshUser={refreshUser} />
      </section>
      <section className="rounded-xl border border-border bg-card p-6">
        <UsernameSection user={user} refreshUser={refreshUser} />
      </section>
    </div>
  )
}

function AvatarSection({
  user,
  refreshUser,
}: {
  user: User
  refreshUser: () => Promise<void>
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [selected, setSelected] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Libera la URL de la previsualización al cambiarla o desmontar.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const currentSrc = mediaUrl(user.avatar_url)
  const shownSrc = preview ?? currentSrc
  const initial = user.username.charAt(0).toUpperCase()

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null)
    const file = e.target.files?.[0]
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Formato no permitido. Usa JPG, PNG o WebP.")
      return
    }
    if (file.size > MAX_BYTES) {
      setError("La imagen supera los 4 MB.")
      return
    }
    if (preview) URL.revokeObjectURL(preview)
    setSelected(file)
    setPreview(URL.createObjectURL(file))
  }

  function reset() {
    if (preview) URL.revokeObjectURL(preview)
    setPreview(null)
    setSelected(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  async function onUpload() {
    if (!selected) return
    setBusy(true)
    setError(null)
    try {
      await users.uploadAvatar(user.id, selected)
      await refreshUser()
      reset()
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function onRemove() {
    setBusy(true)
    setError(null)
    try {
      await users.removeAvatar(user.id)
      await refreshUser()
      reset()
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <Label>Foto de perfil</Label>
      <div className="flex items-center gap-4">
        <div className="size-20 overflow-hidden rounded-full border bg-muted">
          {shownSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shownSrc}
              alt="Avatar"
              width={80}
              height={80}
              className="size-20 object-cover"
            />
          ) : (
            <div className="flex size-20 items-center justify-center text-2xl font-semibold text-muted-foreground">
              {initial}
            </div>
          )}
        </div>
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={onPick}
            disabled={busy}
            className="block text-sm file:mr-3 file:rounded-md file:border file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:text-secondary-foreground hover:file:bg-secondary/80"
          />
          <p className="text-xs text-muted-foreground">
            JPG, PNG o WebP. Máximo 4 MB. Se recorta a 300×300.
          </p>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex gap-2">
        {selected ? (
          <>
            <Button type="button" onClick={onUpload} disabled={busy}>
              {busy ? "Subiendo..." : "Subir foto"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={reset}
              disabled={busy}
            >
              Cancelar
            </Button>
          </>
        ) : user.avatar_url ? (
          <Button
            type="button"
            variant="ghost"
            onClick={onRemove}
            disabled={busy}
          >
            Quitar foto
          </Button>
        ) : null}
      </div>
    </div>
  )
}

function UsernameSection({
  user,
  refreshUser,
}: {
  user: User
  refreshUser: () => Promise<void>
}) {
  const [username, setUsername] = useState(user.username)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ok, setOk] = useState(false)

  const dirty = username.trim() !== user.username

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setOk(false)
    try {
      await users.updateProfile(user.id, { username: username.trim() })
      await refreshUser()
      setOk(true)
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">Nombre de usuario</Label>
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          minLength={3}
          maxLength={20}
          required
        />
        <p className="text-xs text-muted-foreground">
          Letras, números, guiones y guion bajo. 3 a 20 caracteres.
        </p>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {ok ? (
        <p className="text-sm text-green-500">Perfil actualizado.</p>
      ) : null}

      <Button type="submit" disabled={saving || !dirty}>
        {saving ? "Guardando..." : "Guardar cambios"}
      </Button>
    </form>
  )
}
