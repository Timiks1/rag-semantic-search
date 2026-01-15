import { SupabaseVectorStore } from '@langchain/community/vectorstores/supabase'
import { supabase } from '@repo/supabase/client'
import { createEmbeddingModel } from './createEmbeddingModel'

export const createVectorStore = async () => {
  const embeddings = createEmbeddingModel()

  const vectorStore = new SupabaseVectorStore(embeddings, {
    client: supabase,
    tableName: 'embeddings',
    queryName: 'match_embeddings',
  })

  return vectorStore
}
