"use client"

import { useState } from "react"
import { ChevronRight, MoreHorizontal, Plus, FileText } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { Workspace } from "@/lib/use-workspace"
import { EmojiPicker } from "./emoji-picker"

export function PageTreeItem({
  pageId,
  depth,
  ws,
  onRename,
}: {
  pageId: string
  depth: number
  ws: Workspace
  onRename: (id: string) => void
}) {
  const page = ws.pages.find((p) => p.id === pageId)
  const [menuOpen, setMenuOpen] = useState(false)
  if (!page) return null

  const children = ws.childrenOf(page.id)
  const hasChildren = children.length > 0
  const isExpanded = ws.expanded[page.id]
  const isActive = ws.activeId === page.id

  return (
    <div>
      <div
        className={cn(
          "group/item relative flex h-7 cursor-pointer items-center gap-0.5 rounded-md pr-1 text-sm transition-colors",
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent/60",
        )}
        style={{ paddingLeft: `${depth * 12 + 4}px` }}
        onClick={() => ws.setActiveId(page.id)}
      >
        {/* expand chevron / icon swap on hover */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            ws.toggleExpand(page.id)
          }}
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded transition-colors hover:bg-sidebar-border",
            !hasChildren && "invisible group-hover/item:visible",
          )}
          aria-label={isExpanded ? "접기" : "펼치기"}
        >
          <ChevronRight
            className={cn(
              "h-3.5 w-3.5 transition-transform text-muted-foreground",
              isExpanded && "rotate-90",
            )}
          />
        </button>

        <EmojiPicker
          onSelect={(emoji) => ws.setIcon(page.id, emoji)}
          ariaLabel="아이콘 변경"
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-[15px] leading-none hover:bg-sidebar-border"
        >
          {page.icon}
        </EmojiPicker>

        <span className="ml-0.5 flex-1 truncate">
          {page.title || "제목 없음"}
        </span>

        {/* hover actions */}
        <div className="flex shrink-0 items-center opacity-0 transition-opacity group-hover/item:opacity-100">
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger
              onClick={(e) => e.stopPropagation()}
              className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-sidebar-border hover:text-foreground"
              aria-label="페이지 옵션"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation()
                  ws.toggleFavorite(page.id)
                }}
              >
                {page.favorite ? "즐겨찾기에서 제거" : "즐겨찾기에 추가"}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation()
                  onRename(page.id)
                }}
              >
                이름 바꾸기
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation()
                  ws.duplicatePage(page.id)
                }}
              >
                복제
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setMenuOpen(false)
                  void ws.deletePage(page.id)
                }}
              >
                삭제
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              ws.createPage(page.id)
            }}
            className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-sidebar-border hover:text-foreground"
            aria-label="하위 페이지 추가"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div>
          {hasChildren ? (
            children.map((child) => (
              <PageTreeItem
                key={child.id}
                pageId={child.id}
                depth={depth + 1}
                ws={ws}
                onRename={onRename}
              />
            ))
          ) : (
            <div
              className="flex h-7 items-center gap-1 text-sm text-muted-foreground/70"
              style={{ paddingLeft: `${(depth + 1) * 12 + 28}px` }}
            >
              <FileText className="h-3.5 w-3.5" />
              하위 페이지 없음
            </div>
          )}
        </div>
      )}
    </div>
  )
}
