import { createClient } from "@/lib/supabase/server"
import { collectDescendantPageIds, isPersistedId } from "@/lib/page-utils"
import type { Block, Page } from "@/lib/types"

type DbBlock = {
  id: string
  page_id: string
  type: string
  content: string
  checked: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

type DbPage = {
  id: string
  user_id: string
  parent_id: string | null
  title: string
  icon: string
  favorite: boolean
  cover_color: string | null
  created_at: string
  updated_at: string
  blocks?: DbBlock[]
}

function toPageDto(row: DbPage): Page {
  return {
    id: row.id,
    title: row.title,
    icon: row.icon,
    parentId: row.parent_id,
    favorite: row.favorite,
    coverColor: row.cover_color ?? undefined,
    createdAt: new Date(row.created_at).getTime(),
    updatedAt: new Date(row.updated_at).getTime(),
    blocks: (row.blocks ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((block) => ({
        id: block.id,
        type: block.type as Block["type"],
        content: block.content,
        checked: block.type === "todo" ? block.checked : undefined,
      })),
  }
}

async function getOwnedPage(userId: string, pageId: string): Promise<DbPage | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("pages")
    .select("*, blocks(*)")
    .eq("id", pageId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function listPages(userId: string): Promise<Page[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("pages")
    .select("*, blocks(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })

  if (error) throw error
  return (data ?? []).map(toPageDto)
}

export async function createPage(
  userId: string,
  parentId: string | null = null,
): Promise<Page> {
  if (parentId) {
    const parent = await getOwnedPage(userId, parentId)
    if (!parent) throw new Error("NOT_FOUND")
  }

  const supabase = await createClient()
  const pageId = crypto.randomUUID()
  const blockId = crypto.randomUUID()

  const { error: pageError } = await supabase.from("pages").insert({
    id: pageId,
    user_id: userId,
    parent_id: parentId,
  })

  if (pageError) throw pageError

  const { error: blockError } = await supabase.from("blocks").insert({
    id: blockId,
    page_id: pageId,
    type: "text",
    content: "",
    sort_order: 0,
  })

  if (blockError) throw blockError

  const page = await getOwnedPage(userId, pageId)
  if (!page) throw new Error("Failed to create page")
  return toPageDto(page)
}

export async function getPage(userId: string, pageId: string): Promise<Page | null> {
  const page = await getOwnedPage(userId, pageId)
  if (!page) return null
  return toPageDto(page)
}

export async function updatePage(
  userId: string,
  pageId: string,
  patch: {
    title?: string
    icon?: string
    favorite?: boolean
    coverColor?: string | null
  },
): Promise<Page | null> {
  const existing = await getOwnedPage(userId, pageId)
  if (!existing) return null

  const supabase = await createClient()
  const { error } = await supabase
    .from("pages")
    .update({
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.icon !== undefined ? { icon: patch.icon } : {}),
      ...(patch.favorite !== undefined ? { favorite: patch.favorite } : {}),
      ...(patch.coverColor !== undefined ? { cover_color: patch.coverColor } : {}),
    })
    .eq("id", pageId)
    .eq("user_id", userId)

  if (error) throw error

  const page = await getOwnedPage(userId, pageId)
  if (!page) return null
  return toPageDto(page)
}

export async function deletePage(userId: string, pageId: string): Promise<boolean> {
  const existing = await getOwnedPage(userId, pageId)
  if (!existing) return false

  const supabase = await createClient()
  const { data: allPages, error: listError } = await supabase
    .from("pages")
    .select("id, parent_id")
    .eq("user_id", userId)

  if (listError) throw listError

  const toDelete = collectDescendantPageIds(
    (allPages ?? []).map((p) => ({ id: p.id, parentId: p.parent_id })),
    pageId,
  )

  const { error } = await supabase
    .from("pages")
    .delete()
    .in("id", [...toDelete])
    .eq("user_id", userId)

  if (error) throw error
  return true
}

export async function duplicatePage(userId: string, pageId: string): Promise<Page | null> {
  const original = await getOwnedPage(userId, pageId)
  if (!original) return null

  const supabase = await createClient()
  const copyId = crypto.randomUUID()

  const { error: pageError } = await supabase.from("pages").insert({
    id: copyId,
    user_id: userId,
    parent_id: original.parent_id,
    title: original.title ? `${original.title} (사본)` : "제목 없음 (사본)",
    icon: original.icon,
    favorite: false,
    cover_color: original.cover_color,
  })

  if (pageError) throw pageError

  const sortedBlocks = (original.blocks ?? []).sort(
    (a, b) => a.sort_order - b.sort_order,
  )

  if (sortedBlocks.length > 0) {
    const { error: blocksError } = await supabase.from("blocks").insert(
      sortedBlocks.map((block, index) => ({
        id: crypto.randomUUID(),
        page_id: copyId,
        type: block.type,
        content: block.content,
        checked: block.checked,
        sort_order: index,
      })),
    )
    if (blocksError) throw blocksError
  } else {
    await supabase.from("blocks").insert({
      id: crypto.randomUUID(),
      page_id: copyId,
      type: "text",
      content: "",
      sort_order: 0,
    })
  }

  const copy = await getOwnedPage(userId, copyId)
  if (!copy) return null
  return toPageDto(copy)
}

export async function replaceBlocks(
  userId: string,
  pageId: string,
  blocks: Block[],
): Promise<Page | null> {
  const existing = await getOwnedPage(userId, pageId)
  if (!existing) return null

  const normalizedBlocks =
    blocks.length > 0
      ? blocks
      : [{ id: "temp", type: "text" as const, content: "" }]

  const supabase = await createClient()

  const { error: deleteError } = await supabase
    .from("blocks")
    .delete()
    .eq("page_id", pageId)

  if (deleteError) throw deleteError

  const { error: insertError } = await supabase.from("blocks").insert(
    normalizedBlocks.map((block, index) => ({
      ...(isPersistedId(block.id) ? { id: block.id } : { id: crypto.randomUUID() }),
      page_id: pageId,
      type: block.type,
      content: block.content,
      checked: block.type === "todo" ? Boolean(block.checked) : false,
      sort_order: index,
    })),
  )

  if (insertError) throw insertError

  await supabase
    .from("pages")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", pageId)
    .eq("user_id", userId)

  const page = await getOwnedPage(userId, pageId)
  if (!page) return null
  return toPageDto(page)
}
