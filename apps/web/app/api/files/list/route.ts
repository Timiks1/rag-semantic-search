import { NextRequest, NextResponse } from 'next/server'
import { getFiles } from '@repo/data/files'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const project_id = searchParams.get('project_id')

  const files = await getFiles({
    project_id: project_id || undefined,
  })

  return NextResponse.json({ files })
}
