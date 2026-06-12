"use client"

import { useState } from "react"
import {
  Search,
  Settings,
  Plus,
  ChevronsLeft,
  Home,
  Inbox,
  Trash2,
  ChevronDown,
  Check,
  LogOut,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Workspace } from "@/lib/use-workspace"
import { PageTreeItem } from "./page-tree-item"
import { RenameDialog } from "./rename-dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2 pb-1 pt-4 text-xs font-medium text-muted-foreground/80">
      {children}
    </div>
  )
}

function NavRow({
  icon: Icon,
  label,
  onClick,
}: {
  icon: React.ElementType
  label: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-7 w-full items-center gap-2 rounded-md px-2 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent/60"
    >
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{label}</span>
    </button>
  )
}

export function Sidebar({
  ws,
  onCollapse,
  collapsed,
  onLogout,
}: {
  ws: Workspace
  onCollapse: () => void
  collapsed: boolean
  onLogout: () => void
}) {
  const [renameId, setRenameId] = useState<string | null>(null)
  const renamePage = ws.pages.find((p) => p.id === renameId) ?? null

  return (
    <>
      <aside
        className={cn(
          "flex h-full w-60 flex-col border-r border-sidebar-border bg-sidebar transition-all duration-200",
          collapsed && "w-0 -translate-x-full overflow-hidden border-r-0",
        )}
      >
        {/* Workspace switcher */}
        <div className="flex items-center gap-1 p-2">
          <DropdownMenu>
            <DropdownMenuTrigger className="group flex flex-1 items-center gap-2 rounded-md p-1 text-left transition-colors hover:bg-sidebar-accent/60">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-xs font-semibold text-primary-foreground">
                A
              </div>
              <span className="flex-1 truncate text-sm font-medium text-foreground">
                Acme 워크스페이스
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuItem>
                <Check className="h-4 w-4" />
                Acme 워크스페이스
              </DropdownMenuItem>
              <DropdownMenuItem>워크스페이스 만들기</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            onClick={onCollapse}
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent"
            aria-label="사이드바 접기"
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="px-2">
          <NavRow icon={Search} label="검색" />
          <NavRow icon={Home} label="홈" />
          <NavRow icon={Inbox} label="수신함" />
          <NavRow icon={Settings} label="설정" />
        </div>

        <div className="mt-1 flex-1 overflow-y-auto px-2 pb-4">
          {ws.favorites.length > 0 && (
            <>
              <SectionLabel>즐겨찾기</SectionLabel>
              {ws.favorites.map((p) => (
                <button
                  key={`fav-${p.id}`}
                  type="button"
                  onClick={() => ws.setActiveId(p.id)}
                  className={cn(
                    "flex h-7 w-full items-center gap-1.5 rounded-md px-2 text-sm transition-colors",
                    ws.activeId === p.id
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/60",
                  )}
                >
                  <span className="text-[15px] leading-none">{p.icon}</span>
                  <span className="truncate">{p.title || "제목 없음"}</span>
                </button>
              ))}
            </>
          )}

          <div className="flex items-center justify-between pr-1">
            <SectionLabel>개인 페이지</SectionLabel>
            <button
              type="button"
              onClick={() => ws.createPage(null)}
              className="mt-3 flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
              aria-label="페이지 추가"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {ws.rootPages.map((p) => (
            <PageTreeItem
              key={p.id}
              pageId={p.id}
              depth={0}
              ws={ws}
              onRename={setRenameId}
            />
          ))}

          <div className="mt-1">
            <NavRow
              icon={Plus}
              label="페이지 추가"
              onClick={() => ws.createPage(null)}
            />
          </div>

          <div className="mt-4">
            <NavRow icon={Trash2} label="휴지통" />
          </div>
        </div>

        <div className="border-t border-sidebar-border p-2">
          <NavRow icon={LogOut} label="로그아웃" onClick={onLogout} />
        </div>
      </aside>

      <RenameDialog
        page={renamePage}
        onClose={() => setRenameId(null)}
        onSubmit={(title) => {
          if (renameId) ws.renamePage(renameId, title)
          setRenameId(null)
        }}
      />
    </>
  )
}
