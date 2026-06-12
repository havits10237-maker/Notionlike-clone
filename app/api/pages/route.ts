import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth/session"
import * as pageService from "@/lib/services/page-service"

export async function GET() {
  try {
    const user = await requireUser()
    const pages = await pageService.listPages(user.id)
    return NextResponse.json({ pages })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser()
    const body = await request.json().catch(() => ({}))
    const page = await pageService.createPage(user.id, body.parentId ?? null)
    return NextResponse.json({ page }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Parent page not found" }, { status: 404 })
    }
    return NextResponse.json({ error: "Failed to create page" }, { status: 500 })
  }
}
