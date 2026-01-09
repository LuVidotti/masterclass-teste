import { NextRequest, NextResponse } from "next/server"
import { promises as fs } from "fs"
import path from "path"

const TRACKING_FILE = path.join(process.cwd(), "data", "tracking.json")

async function ensureDataDir() {
  const dir = path.dirname(TRACKING_FILE)
  try {
    await fs.access(dir)
  } catch {
    await fs.mkdir(dir, { recursive: true })
  }
}

interface TrackingData {
  events: TrackingEvent[]
  totalEdits: number
}

interface TrackingEvent {
  id: string
  type: string
  path: string
  oldValue?: string
  newValue?: string
  timestamp: string
}

async function readTracking(): Promise<TrackingData> {
  try {
    await ensureDataDir()
    const data = await fs.readFile(TRACKING_FILE, "utf-8")
    return JSON.parse(data)
  } catch {
    return { events: [], totalEdits: 0 }
  }
}

async function saveTracking(data: TrackingData) {
  await ensureDataDir()
  await fs.writeFile(TRACKING_FILE, JSON.stringify(data, null, 2))
}

export async function GET() {
  const data = await readTracking()
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  try {
    const event = await request.json()
    const data = await readTracking()

    data.events.push({
      ...event,
      id: `edit_${Date.now()}`,
      timestamp: new Date().toISOString()
    })
    data.totalEdits++

    // Manter apenas últimos 500 eventos
    if (data.events.length > 500) {
      data.events = data.events.slice(-500)
    }

    await saveTracking(data)
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 })
  }
}

export async function DELETE() {
  await saveTracking({ events: [], totalEdits: 0 })
  return NextResponse.json({ success: true })
}
