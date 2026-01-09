import { NextRequest, NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const LEADS_FILE = path.join(process.cwd(), "data", "leads.json")

async function ensureDataDir() {
  const dir = path.dirname(LEADS_FILE)
  try {
    await fs.access(dir)
  } catch {
    await fs.mkdir(dir, { recursive: true })
  }
}

interface Lead {
  id: string
  name: string
  email: string
  phone?: string
  message?: string
  source?: string
  timestamp: string
  ip?: string
}

async function readLeads(): Promise<Lead[]> {
  try {
    await ensureDataDir()
    const data = await fs.readFile(LEADS_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return []
  }
}

async function saveLeads(leads: Lead[]) {
  await ensureDataDir()
  await fs.writeFile(LEADS_FILE, JSON.stringify(leads, null, 2))
}

// POST - Salvar lead (público)
export async function POST(request: NextRequest) {
  try {
    const lead = await request.json()

    if (!lead.name || !lead.email) {
      return NextResponse.json({ error: "Nome e email são obrigatórios" }, { status: 400 })
    }

    // Pegar IP do header
    const forwardedFor = request.headers.get("x-forwarded-for")
    lead.ip = forwardedFor?.split(",")[0]?.trim() || "unknown"

    const newLead: Lead = {
      id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: lead.name,
      email: lead.email,
      phone: lead.phone || undefined,
      message: lead.message || undefined,
      source: lead.source || "website",
      timestamp: new Date().toISOString(),
      ip: lead.ip
    }

    const leads = await readLeads()
    leads.push(newLead)

    // Limitar a 5000 leads
    if (leads.length > 5000) {
      leads.splice(0, leads.length - 5000)
    }

    await saveLeads(leads)

    return NextResponse.json({ success: true, id: newLead.id })
  } catch {
    return NextResponse.json({ error: "Failed to save lead" }, { status: 500 })
  }
}

// GET - Obter leads (requer senha)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const password = searchParams.get("password")

  const adminPassword = process.env.ADMIN_PASSWORD
  const editPassword = process.env.EDIT_PASSWORD
  const isAuthorized = password && (password === adminPassword || password === editPassword)

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const leads = await readLeads()

  // Calcular estatísticas
  const stats = {
    total: leads.length,
    last24h: 0,
    last7d: 0,
    last30d: 0,
  }

  const now = new Date()
  const h24Ago = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const d7Ago = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const d30Ago = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  leads.forEach((lead) => {
    const leadDate = new Date(lead.timestamp)
    if (leadDate > h24Ago) stats.last24h++
    if (leadDate > d7Ago) stats.last7d++
    if (leadDate > d30Ago) stats.last30d++
  })

  return NextResponse.json({ leads, stats })
}

// DELETE - Limpar leads
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const password = searchParams.get("password")

  const adminPassword = process.env.ADMIN_PASSWORD
  const isAuthorized = password && password === adminPassword

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized - Admin only" }, { status: 401 })
  }

  await saveLeads([])
  return NextResponse.json({ success: true })
}
