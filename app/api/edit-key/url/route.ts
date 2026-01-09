import { NextResponse } from "next/server"

export async function GET() {
  const key = process.env.EDIT_URL_KEY || "edit"
  const value = process.env.EDIT_URL_VALUE || "true"
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"

  return NextResponse.json({
    url: `?${key}=${value}`,
    editUrl: `${baseUrl}/?${key}=${value}`
  })
}
