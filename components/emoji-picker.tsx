"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { pageEmojis } from "@/lib/initial-data"
import { cn } from "@/lib/utils"

export function EmojiPicker({
  children,
  onSelect,
  align = "start",
  className,
  ariaLabel = "Change icon",
}: {
  children: React.ReactNode
  onSelect: (emoji: string) => void
  align?: "start" | "center" | "end"
  className?: string
  ariaLabel?: string
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={className}
        aria-label={ariaLabel}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-auto p-2">
        <div className="grid grid-cols-6 gap-1">
          {pageEmojis.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onSelect(emoji)}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md text-lg transition-colors",
                "hover:bg-accent",
              )}
              aria-label={`Set icon ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
