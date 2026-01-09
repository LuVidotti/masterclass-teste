import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { password } = body

    const adminPassword = process.env.ADMIN_PASSWORD || "admin123"

    if (password === adminPassword) {
      return NextResponse.json({ success: true })
    }

    return NextResponse.json(
      { error: "Senha incorreta" },
      { status: 401 }
    )
  } catch {
    return NextResponse.json(
      { error: "Erro ao autenticar" },
      { status: 500 }
    )
  }
}
