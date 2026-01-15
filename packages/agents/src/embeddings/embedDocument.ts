import { Document } from '@langchain/core/documents'
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter'
import { createVectorStore } from './createVectorStore'
import { translateToEnglish } from '../translation'

export interface EmbedDocumentParams {
  content: string
  metadata: Record<string, unknown>
  chunkSize?: number
  chunkOverlap?: number
}

export const embedDocument = async (params: EmbedDocumentParams) => {
  const { content, metadata, chunkSize = 500, chunkOverlap = 100 } = params

  const translated_content = await translateToEnglish({ text: content })

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize,
    chunkOverlap,
  })

  const chunks = await splitter.splitText(translated_content)

  const documents = chunks.map(
    (chunk, index) =>
      new Document({
        pageContent: chunk,
        metadata: {
          ...metadata,
          chunk_id: index,
        },
      })
  )

  const vectorStore = await createVectorStore()

  const ids = await vectorStore.addDocuments(documents)

  return {
    ids,
    translated_content,
  }
}
