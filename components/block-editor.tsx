"use client"

import { useEffect, useRef } from "react"
import type { Block } from "@/lib/types"
import { cn } from "@/lib/utils"
import { uid } from "@/lib/initial-data"
import { GripVertical, Plus } from "lucide-react"

const blockClasses: Record<Block["type"], string> = {
  heading1: "text-3xl font-bold mt-6 mb-1",
  heading2: "text-2xl font-semibold mt-5 mb-1",
  heading3: "text-xl font-semibold mt-4 mb-1",
  text: "text-base leading-7",
  todo: "text-base leading-7",
  bullet: "text-base leading-7",
  quote: "text-base leading-7 italic",
  divider: "",
}

const placeholders: Record<Block["type"], string> = {
  heading1: "제목 1",
  heading2: "제목 2",
  heading3: "제목 3",
  text: "내용을 입력하세요",
  todo: "할 일",
  bullet: "목록 항목",
  quote: "빈 인용구",
  divider: "",
}

function EditableBlock({
  block,
  className,
  onInput,
  onKeyDown,
  inputRef,
}: {
  block: Block
  className?: string
  onInput: (content: string) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void
  inputRef: (el: HTMLDivElement | null) => void
}) {
  const elRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = elRef.current
    if (!el) return
    if (el.textContent !== block.content) {
      el.textContent = block.content
    }
  }, [block.id]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={(el) => {
        elRef.current = el
        inputRef(el)
      }}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      data-placeholder={placeholders[block.type]}
      onInput={(e) => onInput(e.currentTarget.textContent ?? "")}
      onKeyDown={onKeyDown}
      className={className}
    />
  )
}

export function BlockEditor({
  blocks,
  onChange,
}: {
  blocks: Block[]
  onChange: (blocks: Block[]) => void
}) {
  const refs = useRef<Record<string, HTMLDivElement | null>>({})

  function update(id: string, patch: Partial<Block>) {
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }

  function insertAfter(id: string, type: Block["type"] = "text") {
    const idx = blocks.findIndex((b) => b.id === id)
    const newBlock: Block = { id: uid("b"), type, content: "" }
    const next = [...blocks]
    next.splice(idx + 1, 0, newBlock)
    onChange(next)
    requestAnimationFrame(() => refs.current[newBlock.id]?.focus())
  }

  function removeBlock(id: string) {
    const idx = blocks.findIndex((b) => b.id === id)
    if (blocks.length === 1) return
    const next = blocks.filter((b) => b.id !== id)
    onChange(next)
    const prev = next[Math.max(0, idx - 1)]
    if (prev) {
      requestAnimationFrame(() => {
        const el = refs.current[prev.id]
        if (el) {
          el.focus()
          const range = document.createRange()
          range.selectNodeContents(el)
          range.collapse(false)
          const sel = window.getSelection()
          sel?.removeAllRanges()
          sel?.addRange(range)
        }
      })
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>, block: Block) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      const continued =
        block.type === "todo" || block.type === "bullet" ? block.type : "text"
      insertAfter(block.id, continued)
    }
    if (e.key === "Backspace") {
      const el = refs.current[block.id]
      if (el && el.textContent === "") {
        e.preventDefault()
        removeBlock(block.id)
      }
    }
  }

  return (
    <div className="pb-32">
      {blocks.map((block) => {
        if (block.type === "divider") {
          return (
            <div key={block.id} className="group/block relative py-2">
              <hr className="border-border" />
            </div>
          )
        }

        return (
          <div key={block.id} className="group/block relative flex items-start">
            <div className="absolute -left-12 top-0 flex h-7 items-center gap-0.5 opacity-0 transition-opacity group-hover/block:opacity-100">
              <button
                type="button"
                onClick={() => insertAfter(block.id)}
                className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-accent"
                aria-label="블록 삽입"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="flex h-6 w-5 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-accent"
                aria-label="드래그 핸들"
              >
                <GripVertical className="h-4 w-4" />
              </button>
            </div>

            {block.type === "todo" && (
              <button
                type="button"
                onClick={() => update(block.id, { checked: !block.checked })}
                className={cn(
                  "mr-2 mt-[7px] flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors",
                  block.checked
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted-foreground/40 hover:border-muted-foreground",
                )}
                aria-label={block.checked ? "미완료로 표시" : "완료로 표시"}
              >
                {block.checked && (
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none">
                    <path
                      d="M13 4L6 11L3 8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            )}

            {block.type === "bullet" && (
              <span className="mr-2 mt-[10px] block h-1.5 w-1.5 shrink-0 rounded-full bg-foreground" />
            )}

            {block.type === "quote" && (
              <span className="mr-3 mt-1 block w-0.5 shrink-0 self-stretch rounded bg-foreground" />
            )}

            <EditableBlock
              block={block}
              inputRef={(el) => {
                refs.current[block.id] = el
              }}
              onInput={(content) => update(block.id, { content })}
              onKeyDown={(e) => handleKeyDown(e, block)}
              className={cn(
                "block-content flex-1 rounded px-0.5 outline-none",
                blockClasses[block.type],
                block.type === "todo" &&
                  block.checked &&
                  "text-muted-foreground line-through",
              )}
            />
          </div>
        )
      })}
    </div>
  )
}
