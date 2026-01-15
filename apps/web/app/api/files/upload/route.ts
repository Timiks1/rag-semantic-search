import { NextRequest, NextResponse } from 'next/server'
import { processFile } from '@repo/operations/files'

export async function POST(request: NextRequest) {
  const formData = await request.formData()
  const file = formData.get('file') as File
  const project_id = formData.get('project_id') as string | null

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const result = await processFile({
    file,
    project_id: project_id || undefined,
  })

  return NextResponse.json(result)
}
