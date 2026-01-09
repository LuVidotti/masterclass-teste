import { NextRequest, NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const CONTENT_FILE = path.join(process.cwd(), "data", "content.json")

export async function GET() {
  try {
    const data = await fs.readFile(CONTENT_FILE, "utf-8")
    return NextResponse.json(JSON.parse(data))
  } catch {
    return NextResponse.json({ error: "Content not found" }, { status: 404 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { password, content } = await request.json()

    // Aceita tanto EDIT_PASSWORD quanto ADMIN_PASSWORD
    const editPassword = process.env.EDIT_PASSWORD
    const adminPassword = process.env.ADMIN_PASSWORD

    if (password !== editPassword && password !== adminPassword) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await fs.writeFile(CONTENT_FILE, JSON.stringify(content, null, 2))
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 })
  }
}
