"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  createPageApi,
  deletePageApi,
  duplicatePageApi,
  fetchPages,
  replaceBlocksApi,
  updatePageApi,
} from "./api-client"
import { collectDescendantPageIds } from "./page-utils"
import type { Block, Page } from "./types"

const BLOCK_SAVE_DELAY = 400

export function useWorkspace() {
  const [pages, setPages] = useState<Page[]>([])
  const [activeId, setActiveIdState] = useState<string>("")
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const pagesRef = useRef<Page[]>([])
  const activeIdRef = useRef("")
  const blockSaveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})
  const pendingBlocksRef = useRef<Record<string, Block[]>>({})

  useEffect(() => {
    pagesRef.current = pages
  }, [pages])

  useEffect(() => {
    activeIdRef.current = activeId
  }, [activeId])

  const flushBlockSave = useCallback(async (pageId: string) => {
    const timer = blockSaveTimers.current[pageId]
    if (timer) {
      clearTimeout(timer)
      delete blockSaveTimers.current[pageId]
    }

    const blocks = pendingBlocksRef.current[pageId]
    if (!blocks) return

    delete pendingBlocksRef.current[pageId]

    const updated = await replaceBlocksApi(pageId, blocks)
    setPages((prev) => prev.map((p) => (p.id === pageId ? updated : p)))
    return updated
  }, [])

  const flushAllPendingSaves = useCallback(async () => {
    const pageIds = Object.keys(pendingBlocksRef.current)
    await Promise.all(pageIds.map((id) => flushBlockSave(id)))
  }, [flushBlockSave])

  useEffect(() => {
    function handleBeforeUnload() {
      const pageIds = Object.keys(pendingBlocksRef.current)
      for (const pageId of pageIds) {
        const blocks = pendingBlocksRef.current[pageId]
        if (!blocks) continue
        fetch(`/api/pages/${pageId}/blocks`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ blocks }),
          keepalive: true,
        }).catch(() => {})
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchPages()
        if (cancelled) return
        setPages(data)
        setActiveIdState((prev) => {
          if (prev && data.some((p) => p.id === prev)) return prev
          return data[0]?.id ?? ""
        })
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "데이터를 불러오지 못했습니다.")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const setActiveId = useCallback(
    (nextId: string) => {
      const currentId = activeIdRef.current
      if (currentId && currentId !== nextId && pendingBlocksRef.current[currentId]) {
        void flushBlockSave(currentId)
      }
      setActiveIdState(nextId)
    },
    [flushBlockSave],
  )

  const activePage = useMemo(
    () => pages.find((p) => p.id === activeId) ?? null,
    [pages, activeId],
  )

  const rootPages = useMemo(
    () => pages.filter((p) => p.parentId === null),
    [pages],
  )

  const favorites = useMemo(() => pages.filter((p) => p.favorite), [pages])

  const childrenOf = useCallback(
    (parentId: string) => pages.filter((p) => p.parentId === parentId),
    [pages],
  )

  const createPage = useCallback(async (parentId: string | null = null) => {
    try {
      const newPage = await createPageApi(parentId)
      setPages((prev) => [...prev, newPage])
      if (parentId) {
        setExpanded((prev) => ({ ...prev, [parentId]: true }))
      }
      setActiveId(newPage.id)
      return newPage.id
    } catch (err) {
      setError(err instanceof Error ? err.message : "페이지 생성에 실패했습니다.")
      return ""
    }
  }, [setActiveId])

  const updatePage = useCallback(async (id: string, patch: Partial<Page>) => {
    setPages((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p,
      ),
    )
    try {
      const updated = await updatePageApi(id, patch)
      setPages((prev) => prev.map((p) => (p.id === id ? updated : p)))
    } catch (err) {
      setError(err instanceof Error ? err.message : "페이지 수정에 실패했습니다.")
      const data = await fetchPages().catch(() => null)
      if (data) setPages(data)
    }
  }, [])

  const renamePage = useCallback(
    (id: string, title: string) => updatePage(id, { title }),
    [updatePage],
  )

  const setIcon = useCallback(
    (id: string, icon: string) => updatePage(id, { icon }),
    [updatePage],
  )

  const toggleFavorite = useCallback(
    async (id: string) => {
      const page = pagesRef.current.find((p) => p.id === id)
      if (!page) return
      await updatePage(id, { favorite: !page.favorite })
    },
    [updatePage],
  )

  const deletePage = useCallback(async (id: string) => {
    const currentPages = pagesRef.current
    const currentActiveId = activeIdRef.current
    const toDelete = collectDescendantPageIds(currentPages, id)
    const remaining = currentPages.filter((p) => !toDelete.has(p.id))
    const nextActiveId = toDelete.has(currentActiveId)
      ? (remaining[0]?.id ?? "")
      : currentActiveId

    for (const pageId of toDelete) {
      const timer = blockSaveTimers.current[pageId]
      if (timer) {
        clearTimeout(timer)
        delete blockSaveTimers.current[pageId]
      }
      delete pendingBlocksRef.current[pageId]
    }

    setPages(remaining)
    setActiveIdState(nextActiveId)

    try {
      await deletePageApi(id)
    } catch (err) {
      setPages(currentPages)
      setActiveIdState(currentActiveId)
      setError(err instanceof Error ? err.message : "페이지 삭제에 실패했습니다.")
    }
  }, [])

  const duplicatePage = useCallback(async (id: string) => {
    try {
      const copy = await duplicatePageApi(id)
      setPages((prev) => {
        const idx = prev.findIndex((p) => p.id === id)
        const next = [...prev]
        next.splice(idx + 1, 0, copy)
        return next
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "페이지 복제에 실패했습니다.")
    }
  }, [])

  const updateBlocks = useCallback((pageId: string, blocks: Block[]) => {
    pendingBlocksRef.current[pageId] = blocks

    setPages((prev) =>
      prev.map((p) =>
        p.id === pageId ? { ...p, blocks, updatedAt: Date.now() } : p,
      ),
    )

    const existingTimer = blockSaveTimers.current[pageId]
    if (existingTimer) clearTimeout(existingTimer)

    blockSaveTimers.current[pageId] = setTimeout(async () => {
      try {
        await flushBlockSave(pageId)
      } catch (err) {
        setError(err instanceof Error ? err.message : "블록 저장에 실패했습니다.")
      }
    }, BLOCK_SAVE_DELAY)
  }, [flushBlockSave])

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))
  }, [])

  return {
    pages,
    activeId,
    activePage,
    rootPages,
    favorites,
    expanded,
    loading,
    error,
    setActiveId,
    childrenOf,
    createPage,
    updatePage,
    renamePage,
    setIcon,
    toggleFavorite,
    deletePage,
    duplicatePage,
    updateBlocks,
    toggleExpand,
    flushAllPendingSaves,
  }
}

export type Workspace = ReturnType<typeof useWorkspace>
