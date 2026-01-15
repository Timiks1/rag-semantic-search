'use client'

import { useState, useEffect } from 'react'
import { FileUpload } from './FileUpload'
import { FileList } from './FileList'

export interface FileItem {
  id: string
  name: string
  type: string
  size: number
  created_at: string
  embedding_count: number
}

export const FileManager = () => {
  const [files, setFiles] = useState<FileItem[]>([])
  const [is_uploading, setIsUploading] = useState(false)

  const fetchFiles = async () => {
    const response = await fetch('/api/files/list')
    const data = await response.json()

    setFiles(data.files)
  }

  useEffect(() => {
    fetchFiles()
  }, [])

  const handleFileUpload = async (file: File) => {
    setIsUploading(true)

    const formData = new FormData()

    formData.append('file', file)

    const response = await fetch('/api/files/upload', {
      method: 'POST',
      body: formData,
    })

    await response.json()

    await fetchFiles()
    setIsUploading(false)
  }

  const handleFileDelete = async (id: string) => {
    await fetch(`/api/files/${id}`, {
      method: 'DELETE',
    })

    await fetchFiles()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">📁 File Manager</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">Manage your documents</p>
      </div>

      <div className="p-4">
        <FileUpload onUpload={handleFileUpload} disabled={is_uploading} />
      </div>

      <div className="flex-1 overflow-y-auto">
        <FileList files={files} onDelete={handleFileDelete} />
      </div>
    </div>
  )
}
