import { ChatOpenAI } from '@langchain/openai'
import { ChatPromptTemplate } from '@langchain/core/prompts'

export interface TranslateToEnglishParams {
  text: string
  chunk_size?: number
}

const translateChunk = async (chunk: string) => {
  const model = new ChatOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-4o-mini',
    temperature: 0,
  })

  const prompt = ChatPromptTemplate.fromMessages([
    [
      'system',
      `You are a professional translator. Translate the following text to English.

Rules:
- Preserve formatting and structure
- Keep technical terms accurate
- If text is already in English, return it unchanged
- Only output the translated text, no explanations`,
    ],
    ['user', '{text}'],
  ])

  const chain = prompt.pipe(model)

  const response = await chain.invoke({ text: chunk })

  return response.content as string
}

export const translateToEnglish = async (params: TranslateToEnglishParams) => {
  const { text, chunk_size = 4000 } = params

  if (text.length <= chunk_size) {
    return await translateChunk(text)
  }

  const chunks = []
  const sentences = text.split(/(?<=[.!?])\s+/)

  const chunk_groups = sentences.reduce<string[][]>(
    (groups, sentence) => {
      const last_group = groups[groups.length - 1]
      const current_length = last_group?.join(' ').length || 0

      if (last_group && current_length + sentence.length < chunk_size) {
        last_group.push(sentence)
      } else {
        groups.push([sentence])
      }

      return groups
    },
    [[]]
  )

  const translated_chunks = await Promise.all(
    chunk_groups.map((group) => translateChunk(group.join(' ')))
  )

  return translated_chunks.join(' ')
}
