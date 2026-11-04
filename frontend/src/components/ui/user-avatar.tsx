import { mediaUrl } from "@/lib/api"
import { cn } from "cn"

/**
 * Avatar circular del usuario. Muestra la imagen (servida por la API como
 * image/webp) o, si no hay, la inicial del nombre. El tamaño se controla con
 * `className` (p. ej. "size-8").
 */
export function UserAvatar({
  username,
  avatarUrl,
  className,
}: {
  username: string
  avatarUrl?: string | null
  className?: string
}) {
  const src = mediaUrl(avatarUrl)
  const initial = username.charAt(0).toUpperCase()
  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-xs font-semibold text-muted-foreground",
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initial
      )}
    </span>
  )
}
