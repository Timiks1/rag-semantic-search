import { embedDocument } from '@repo/agents/embeddings'
import { deleteEmbeddings } from '@repo/data/embeddings'

export interface CreateTextEmbeddingsParams {
  content: string
  metadata: Record<string, unknown>
  chunkSize?: number
  chunkOverlap?: number
}

export const createTextEmbeddings = async (params: CreateTextEmbeddingsParams) => {
  const { content, metadata, chunkSize, chunkOverlap } = params

  const result = await embedDocument({
    content,
    metadata,
    chunkSize,
    chunkOverlap,
  })

  return result
}

export interface DeleteTextEmbeddingsParams {
  resource?: string
  resource_id?: string | string[]
  file_name?: string
  project_id?: string
}

export const deleteTextEmbeddings = async (params: DeleteTextEmbeddingsParams) => {
  await deleteEmbeddings(params)
}
