'use client'

import type { Message } from './ChatInterface'

export interface MessageListProps {
  messages: Message[]
  is_loading: boolean
}

export const MessageList = ({ messages, is_loading }: MessageListProps) => {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4">
      {messages.length === 0 && (
        <div className="text-center text-slate-500 dark:text-slate-400 mt-20">
          <div className="text-6xl mb-4">💬</div>
          <p className="text-xl font-semibold mb-2">Start a conversation</p>
          <p className="text-sm">Upload documents and ask questions to get AI-powered insights</p>
        </div>
      )}

      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom duration-300`}
        >
          <div
            className={`max-w-[75%] rounded-2xl p-4 shadow-lg ${
              message.role === 'user'
                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {message.role === 'user' ? (
              <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
            ) : (
              <div className="space-y-6">
                {message.results?.map((result, index) => (
                  <div key={index} className="space-y-3">
                    {message.results && message.results.length > 1 && (
                      <div className="flex items-start gap-2">
                        <span className="text-xs font-semibold px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-md">
                          Query {index + 1}
                        </span>
                        <p className="text-xs text-slate-500 dark:text-slate-400 italic flex-1">
                          {result.query}
                        </p>
                      </div>
                    )}
                    
                    <p className="whitespace-pre-wrap leading-relaxed">{result.answer}</p>

                    {result.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                        <p className="text-xs font-semibold mb-2 text-slate-600 dark:text-slate-400">📚 Sources:</p>
                        <div className="space-y-2">
                          {result.sources.map((source, sourceIndex) => (
                            <div key={sourceIndex} className="text-xs p-2 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                                  Similarity: {(source.similarity * 100).toFixed(1)}%
                                </span>
                              </div>
                              <p className="line-clamp-2 text-slate-600 dark:text-slate-300">{source.content}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {message.results && index < message.results.length - 1 && (
                      <div className="border-t border-slate-200 dark:border-slate-700"></div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}

      {is_loading && (
        <div className="flex justify-start animate-in slide-in-from-bottom duration-300">
          <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-2xl p-4 shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-sm">Thinking...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
