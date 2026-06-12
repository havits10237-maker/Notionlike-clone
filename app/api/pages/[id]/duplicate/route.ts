import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth/session"
import * as pageService from "@/lib/services/page-service"

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(_request: Request, context: RouteContext) {
  try {
    const user = await requireUser()
    const { id } = await context.params
    const page = await pageService.duplicatePage(user.id, id)
    if (!page) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json({ page }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
