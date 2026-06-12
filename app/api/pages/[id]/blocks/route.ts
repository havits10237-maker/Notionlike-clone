import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth/session"
import * as pageService from "@/lib/services/page-service"
import type { Block } from "@/lib/types"

type RouteContext = { params: Promise<{ id: string }> }

export async function PUT(request: Request, context: RouteContext) {
  try {
    const user = await requireUser()
    const { id } = await context.params
    const body = await request.json()
    const blocks = body.blocks as Block[]

    if (!Array.isArray(blocks)) {
      return NextResponse.json({ error: "Invalid blocks payload" }, { status: 400 })
    }

    const page = await pageService.replaceBlocks(user.id, id, blocks)
    if (!page) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    return NextResponse.json({ page })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
