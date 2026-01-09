import { NextRequest, NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const CONVERSIONS_FILE = path.join(process.cwd(), "data", "conversions.json")

async function ensureDataDir() {
  const dir = path.dirname(CONVERSIONS_FILE)
  try {
    await fs.access(dir)
  } catch {
    await fs.mkdir(dir, { recursive: true })
  }
}

async function readConversions() {
  try {
    await ensureDataDir()
    const data = await fs.readFile(CONVERSIONS_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function saveConversions(conversions: unknown[]) {
  await ensureDataDir()
  await fs.writeFile(CONVERSIONS_FILE, JSON.stringify(conversions, null, 2))
}

// POST - Salvar conversão (público)
export async function POST(request: NextRequest) {
  try {
    const event = await request.json()

    if (!event.action || !event.timestamp) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 })
    }

    // Pegar IP do header se não vier no body
    if (!event.ip) {
      const forwardedFor = request.headers.get("x-forwarded-for")
      event.ip = forwardedFor?.split(",")[0]?.trim() || "unknown"
    }

    const conversions = await readConversions()
    conversions.push(event)

    // Limitar a 1000 conversões
    if (conversions.length > 1000) {
      conversions.splice(0, conversions.length - 1000)
    }

    await saveConversions(conversions)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 })
  }
}

// GET - Obter conversões (requer senha)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const password = searchParams.get("password")

  const adminPassword = process.env.ADMIN_PASSWORD
  const editPassword = process.env.EDIT_PASSWORD
  const isAuthorized = password && (password === adminPassword || password === editPassword)

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const conversions = await readConversions()

  // Calcular estatísticas
  const stats = {
    total: conversions.length,
    byAction: {} as Record<string, number>,
    byCountry: {} as Record<string, number>,
    byCity: {} as Record<string, number>,
    last24h: 0,
    last7d: 0,
  }

  const now = new Date()
  const h24Ago = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const d7Ago = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  conversions.forEach((conv: { action: string; location?: { country?: string; city?: string }; timestamp: string }) => {
    stats.byAction[conv.action] = (stats.byAction[conv.action] || 0) + 1
    if (conv.location?.country) {
      stats.byCountry[conv.location.country] = (stats.byCountry[conv.location.country] || 0) + 1
    }
    if (conv.location?.city) {
      stats.byCity[conv.location.city] = (stats.byCity[conv.location.city] || 0) + 1
    }
    const eventDate = new Date(conv.timestamp)
    if (eventDate > h24Ago) stats.last24h++
    if (eventDate > d7Ago) stats.last7d++
  })

  return NextResponse.json({ conversions, stats })
}

// DELETE - Limpar conversões
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const password = searchParams.get("password")

  const adminPassword = process.env.ADMIN_PASSWORD
  const editPassword = process.env.EDIT_PASSWORD
  const isAuthorized = password && (password === adminPassword || password === editPassword)

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  await saveConversions([])
  return NextResponse.json({ success: true })
}
