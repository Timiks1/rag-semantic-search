'use client'

import { useState, DragEvent, ChangeEvent } from 'react'

export interface FileUploadProps {
  onUpload: (file: File) => void
  disabled?: boolean
}

export const FileUpload = ({ onUpload, disabled }: FileUploadProps) => {
  const [is_dragging, setIsDragging] = useState(false)

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]

    if (file && !disabled) {
      onUpload(file)
    }
  }

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (file && !disabled) {
      onUpload(file)
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
        is_dragging
          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 scale-105'
          : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800/50'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input
        type="file"
        onChange={handleFileSelect}
        disabled={disabled}
        accept=".pdf,.txt,.md"
        className="hidden"
        id="file-upload"
      />
      <label htmlFor="file-upload" className="cursor-pointer">
        <div className="text-4xl mb-3">📄</div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {disabled ? 'Uploading...' : 'Drag and drop a file here'}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">or click to browse</p>
        <div className="flex items-center justify-center gap-2 mt-3">
          <span className="text-xs px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-md">PDF</span>
          <span className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-md">TXT</span>
          <span className="text-xs px-2 py-1 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 rounded-md">MD</span>
        </div>
      </label>
    </div>
  )
}
