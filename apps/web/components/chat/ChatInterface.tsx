'use client'

import { useState } from 'react'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'

export interface QueryResult {
  query: string
  answer: string
  sources: Array<{
    content: string
    metadata: Record<string, unknown>
    similarity: number
  }>
}

export interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  results?: QueryResult[]
  language?: string
}

export const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([])
  const [is_loading, setIsLoading] = useState(false)

  const handleSendMessage = async (content: string) => {
    const user_message: Message = {
      id: Date.now().toString(),
      content,
      role: 'user',
    }

    setMessages((prev) => [...prev, user_message])
    setIsLoading(true)

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: content }),
    })

    const data = await response.json()

    const assistant_message: Message = {
      id: (Date.now() + 1).toString(),
      content: '',
      role: 'assistant',
      results: data.results,
      language: data.language,
    }

    setMessages((prev) => [...prev, assistant_message])
    setIsLoading(false)
  }

  return (
    <div className="flex flex-col h-full">
      <MessageList messages={messages} is_loading={is_loading} />
      <MessageInput onSend={handleSendMessage} disabled={is_loading} />
    </div>
  )
}
