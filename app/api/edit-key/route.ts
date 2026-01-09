import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { key } = await request.json()

    const expectedKey = process.env.EDIT_URL_KEY || "edit"
    const expectedValue = process.env.EDIT_URL_VALUE || "true"
    const expected = `${expectedKey}=${expectedValue}`

    return NextResponse.json({ valid: key === expected })
  } catch {
    return NextResponse.json({ valid: false })
  }
}
