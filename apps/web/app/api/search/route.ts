import { NextRequest, NextResponse } from 'next/server'
import { similaritySearchWithScore } from '@repo/agents/embeddings'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { query, limit = 5, filter = {} } = body

  if (!query) {
    return NextResponse.json({ error: 'No query provided' }, { status: 400 })
  }

  const results = await similaritySearchWithScore({
    query,
    limit,
    filter,
  })

  return NextResponse.json({ results })
}
