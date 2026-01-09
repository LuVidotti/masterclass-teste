import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { password } = body

    const editPassword = process.env.EDIT_PASSWORD || "edit123"

    if (password === editPassword) {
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
