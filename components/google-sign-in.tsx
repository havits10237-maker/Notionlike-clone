"use client"

import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

function GoogleSignInForm() {
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") || "/"
  const errorParam = searchParams.get("error")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(errorParam)

  async function handleGoogleSignIn() {
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const origin = window.location.origin
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?redirect=${encodeURIComponent(redirect)}`,
      },
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-lg font-semibold text-primary-foreground">
            N
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">로그인</h1>
          <p className="text-sm text-muted-foreground">
            Google 계정으로 워크스페이스에 접속하세요.
          </p>
        </div>

        {error && (
          <p className="text-center text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <Button
          type="button"
          className="w-full"
          disabled={loading}
          onClick={handleGoogleSignIn}
        >
          {loading ? "연결 중..." : "Google로 계속하기"}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Google Cloud Console의 승인된 리디렉션 URI에
          <br />
          <code className="text-[11px]">
            https://bbnvzmwkscmxgzwwxhug.supabase.co/auth/v1/callback
          </code>
          <br />
          가 등록되어 있어야 합니다.
        </p>
      </div>
    </div>
  )
}

export function GoogleSignIn() {
  return (
    <Suspense>
      <GoogleSignInForm />
    </Suspense>
  )
}
