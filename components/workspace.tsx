"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { useWorkspace } from "@/lib/use-workspace"
import { logoutApi } from "@/lib/api-client"
import { Sidebar } from "./sidebar"
import { PageEditor } from "./page-editor"

export function Workspace() {
  const ws = useWorkspace()
  const [collapsed, setCollapsed] = useState(false)
  const router = useRouter()

  async function handleLogout() {
    await ws.flushAllPendingSaves()
    await logoutApi()
    router.push("/login")
    router.refresh()
  }

  if (ws.loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background text-muted-foreground">
        워크스페이스를 불러오는 중...
      </div>
    )
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-sidebar">
      {ws.error && (
        <div className="border-b border-destructive/20 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {ws.error}
        </div>
      )}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          ws={ws}
          collapsed={collapsed}
          onCollapse={() => setCollapsed(true)}
          onLogout={handleLogout}
        />
        <main className="flex flex-1 overflow-hidden">
          <PageEditor
            ws={ws}
            sidebarCollapsed={collapsed}
            onOpenSidebar={() => setCollapsed(false)}
          />
        </main>
      </div>
    </div>
  )
}
