"use client"

import { useRef } from "react"
import {
  ChevronsRight,
  Star,
  MoreHorizontal,
  Share2,
  MessageSquare,
  Clock,
} from "lucide-react"
import type { Workspace } from "@/lib/use-workspace"
import { EmojiPicker } from "./emoji-picker"
import { BlockEditor } from "./block-editor"
import { cn } from "@/lib/utils"

function Breadcrumb({ ws }: { ws: Workspace }) {
  const page = ws.activePage
  if (!page) return null
  const trail: { id: string; title: string; icon: string }[] = []
  let current = page
  while (current) {
    trail.unshift({ id: current.id, title: current.title, icon: current.icon })
    const parent = current.parentId
      ? ws.pages.find((p) => p.id === current.parentId)
      : null
    if (!parent) break
    current = parent
  }
  return (
    <div className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
      {trail.map((t, i) => (
        <div key={t.id} className="flex min-w-0 items-center gap-1">
          {i > 0 && <span className="text-muted-foreground/50">/</span>}
          <button
            type="button"
            onClick={() => ws.setActiveId(t.id)}
            className="flex min-w-0 items-center gap-1 rounded px-1 py-0.5 hover:bg-accent"
          >
            <span className="text-sm leading-none">{t.icon}</span>
            <span className="truncate text-foreground/80">
              {t.title || "제목 없음"}
            </span>
          </button>
        </div>
      ))}
    </div>
  )
}

export function PageEditor({
  ws,
  onOpenSidebar,
  sidebarCollapsed,
}: {
  ws: Workspace
  onOpenSidebar: () => void
  sidebarCollapsed: boolean
}) {
  const titleRef = useRef<HTMLTextAreaElement>(null)
  const page = ws.activePage

  if (!page) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
        <p className="text-lg font-medium text-foreground">선택된 페이지가 없습니다</p>
        <button
          type="button"
          onClick={() => ws.createPage(null)}
          className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:opacity-90"
        >
          페이지 만들기
        </button>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-1 flex-col bg-background">
      {/* top bar */}
      <header className="flex h-11 shrink-0 items-center justify-between gap-2 px-3">
        <div className="flex min-w-0 items-center gap-1.5">
          {sidebarCollapsed && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
              aria-label="사이드바 열기"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          )}
          <Breadcrumb ws={ws} />
        </div>
        <div className="flex shrink-0 items-center gap-0.5 text-muted-foreground">
          <button className="hidden rounded-md px-2 py-1 text-sm hover:bg-accent sm:block">
            공유
          </button>
          <button
            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"
            aria-label="댓글"
          >
            <MessageSquare className="h-4 w-4" />
          </button>
          <button
            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"
            aria-label="업데이트"
          >
            <Clock className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => ws.toggleFavorite(page.id)}
            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"
            aria-label="즐겨찾기"
          >
            <Star
              className={cn(
                "h-4 w-4",
                page.favorite && "fill-amber-400 text-amber-400",
              )}
            />
          </button>
          <button
            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"
            aria-label="더 보기"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-12 py-2">
          {/* icon */}
          <EmojiPicker
            onSelect={(emoji) => ws.setIcon(page.id, emoji)}
            ariaLabel="페이지 아이콘 변경"
            className="mb-1 mt-6 flex h-[78px] w-[78px] items-center justify-center rounded-lg text-[64px] leading-none transition-colors hover:bg-accent"
          >
            {page.icon}
          </EmojiPicker>

          {/* title */}
          <textarea
            ref={titleRef}
            value={page.title}
            onChange={(e) => {
              ws.renamePage(page.id, e.target.value)
              e.target.style.height = "auto"
              e.target.style.height = `${e.target.scrollHeight}px`
            }}
            rows={1}
            placeholder="제목 없음"
            className="w-full resize-none border-none bg-transparent text-[40px] font-bold leading-tight text-foreground outline-none placeholder:text-muted-foreground/40"
          />

          {/* blocks */}
          <div className="mt-2">
            <BlockEditor
              key={page.id}
              blocks={page.blocks}
              onChange={(blocks) => ws.updateBlocks(page.id, blocks)}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
