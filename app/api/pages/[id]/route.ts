import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth/session"
import * as pageService from "@/lib/services/page-service"

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireUser()
    const { id } = await context.params
    const page = await pageService.getPage(user.id, id)
    if (!page) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json({ page })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireUser()
    const { id } = await context.params
    const body = await request.json()

    const page = await pageService.updatePage(user.id, id, {
      title: body.title,
      icon: body.icon,
      favorite: body.favorite,
      coverColor: body.coverColor,
    })

    if (!page) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    return NextResponse.json({ page })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const user = await requireUser()
    const { id } = await context.params
    const deleted = await pageService.deletePage(user.id, id)
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
