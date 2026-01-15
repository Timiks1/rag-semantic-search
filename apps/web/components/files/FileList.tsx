'use client'

import type { FileItem } from './FileManager'

export interface FileListProps {
  files: FileItem[]
  onDelete: (id: string) => void
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const FileList = ({ files, onDelete }: FileListProps) => {
  if (files.length === 0) {
    return (
      <div className="p-6 text-center text-slate-500 dark:text-slate-400">
        <div className="text-4xl mb-3">📂</div>
        <p className="text-sm">No files uploaded yet</p>
        <p className="text-xs mt-1 opacity-70">Upload documents to get started</p>
      </div>
    )
  }

  return (
    <div className="space-y-2 p-4">
      {files.map((file) => (
        <div
          key={file.id}
          className="group flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-xl hover:shadow-md transition-all duration-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="text-2xl">
              {file.type === 'application/pdf' ? '📕' : file.type === 'text/markdown' ? '📘' : '📄'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-slate-900 dark:text-slate-100">{file.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {formatFileSize(file.size)}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500">•</span>
                <span className="text-xs px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full">
                  {file.embedding_count} chunks
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onDelete(file.id)}
            className="ml-2 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  )
}
