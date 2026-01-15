import { OpenAIEmbeddings } from '@langchain/openai'

export const createEmbeddingModel = () => {
  const api_key = process.env.OPENAI_API_KEY

  if (!api_key) {
    throw new Error('Missing OPENAI_API_KEY environment variable')
  }

  const model = new OpenAIEmbeddings({
    apiKey: api_key,
    model: 'text-embedding-3-large',
    dimensions: 512,
  })

  return model
}
