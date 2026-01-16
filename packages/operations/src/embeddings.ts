import { embedDocument } from '@repo/agents/embeddings'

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
