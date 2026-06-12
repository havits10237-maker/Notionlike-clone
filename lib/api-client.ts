import type { Block, Page } from "./types"

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json()
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? "Request failed")
  }
  return data as T
}

export async function fetchPages(): Promise<Page[]> {
  const data = await parseJson<{ pages: Page[] }>(
    await fetch("/api/pages", { cache: "no-store" }),
  )
  return data.pages
}

export async function createPageApi(parentId: string | null): Promise<Page> {
  const data = await parseJson<{ page: Page }>(
    await fetch("/api/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ parentId }),
    }),
  )
  return data.page
}

export async function updatePageApi(
  id: string,
  patch: Partial<Pick<Page, "title" | "icon" | "favorite" | "coverColor">>,
): Promise<Page> {
  const data = await parseJson<{ page: Page }>(
    await fetch(`/api/pages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }),
  )
  return data.page
}

export async function deletePageApi(id: string): Promise<void> {
  await parseJson<{ ok: boolean }>(
    await fetch(`/api/pages/${id}`, { method: "DELETE" }),
  )
}

export async function duplicatePageApi(id: string): Promise<Page> {
  const data = await parseJson<{ page: Page }>(
    await fetch(`/api/pages/${id}/duplicate`, { method: "POST" }),
  )
  return data.page
}

export async function replaceBlocksApi(pageId: string, blocks: Block[]): Promise<Page> {
  const data = await parseJson<{ page: Page }>(
    await fetch(`/api/pages/${pageId}/blocks`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocks }),
    }),
  )
  return data.page
}

export async function logoutApi(): Promise<void> {
  await parseJson<{ ok: boolean }>(
    await fetch("/api/auth/logout", { method: "POST" }),
  )
}
