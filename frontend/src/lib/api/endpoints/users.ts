import { api } from "../main"
import type {
  LeaderboardItem,
  Paginated,
  PublicProfile,
  UpdateProfilePayload,
  UserProgress,
} from "../types"

export const users = {
  leaderboard(page = 1, limit = 20) {
    return api
      .get<Paginated<LeaderboardItem>>("/users/leaderboard", {
        params: { page, limit },
      })
      .then((r) => r.data)
  },
  progress(id: string) {
    return api.get<UserProgress>(`/users/${id}/progress`).then((r) => r.data)
  },
  updateProfile(id: string, payload: UpdateProfilePayload) {
    return api.patch<PublicProfile>(`/users/${id}`, payload).then((r) => r.data)
  },
  // Sube el avatar como multipart. El Content-Type se deja en undefined para que
  // el navegador ponga el boundary correcto del multipart/form-data.
  uploadAvatar(id: string, file: File) {
    const form = new FormData()
    form.append("file", file)
    return api
      .post<PublicProfile>(`/users/${id}/avatar`, form, {
        headers: { "Content-Type": undefined },
      })
      .then((r) => r.data)
  },
  removeAvatar(id: string) {
    return api
      .delete<PublicProfile>(`/users/${id}/avatar`)
      .then((r) => r.data)
  },
}
