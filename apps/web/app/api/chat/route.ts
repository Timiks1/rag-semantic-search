import { NextRequest, NextResponse } from 'next/server'
import { chat } from '@repo/agents/chat'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { message, project_id, file_name } = body

  if (!message) {
    return NextResponse.json({ error: 'No message provided' }, { status: 400 })
  }

  const result = await chat({
    message,
    project_id,
    file_name,
  })

  return NextResponse.json(result)
}
