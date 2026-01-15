import { ChatInterface } from '@/components/chat/ChatInterface'
import { FileManager } from '@/components/files/FileManager'

export default function Home() {
  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-900 dark:via-blue-950 dark:to-purple-950">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold gradient-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
            RAG Semantic Search
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Chat with your documents using AI-powered semantic search
          </p>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden p-4 gap-4">
        <div className="flex-1 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <ChatInterface />
        </div>

        <div className="w-96 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <FileManager />
        </div>
      </div>
    </div>
  )
}
