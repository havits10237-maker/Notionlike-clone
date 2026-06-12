import { createClient } from "@/lib/supabase/server"
import type { SessionUser } from "./types"

export async function getSession(): Promise<SessionUser | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  return {
    id: user.id,
    email: user.email ?? "",
    name:
      (user.user_metadata?.full_name as string | undefined) ??
      (user.user_metadata?.name as string | undefined) ??
      null,
    avatarUrl: (user.user_metadata?.avatar_url as string | undefined) ?? null,
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSession()
  if (!user) {
    throw new Error("UNAUTHORIZED")
  }
  return user
}
