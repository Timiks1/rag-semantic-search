import { NextRequest, NextResponse } from 'next/server'
import { deleteFileWithEmbeddings } from '@repo/operations/files'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  await deleteFileWithEmbeddings(id)

  return NextResponse.json({ success: true })
}
