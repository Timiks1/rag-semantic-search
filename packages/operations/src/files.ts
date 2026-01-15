import pdfParse from 'pdf-parse'
import { createFile, deleteFile, uploadFileToStorage, deleteFileFromStorage, updateFile, getFile } from '@repo/data/files'
import { createTextEmbeddings } from './embeddings'

export interface ProcessFileParams {
  file: File
  project_id?: string
}

const extractTextFromPdf = async (file: File) => {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const data = await pdfParse(buffer)

  return data.text
}

const extractTextFromFile = async (file: File) => {
  const file_type = file.type

  if (file_type === 'application/pdf') {
    return await extractTextFromPdf(file)
  }

  if (file_type === 'text/plain' || file_type === 'text/markdown') {
    return await file.text()
  }

  throw new Error(`Unsupported file type: ${file_type}`)
}

export const processFile = async (params: ProcessFileParams) => {
  const { file, project_id } = params

  const text = await extractTextFromFile(file)

  const storage_path = `${project_id || 'default'}/${Date.now()}_${file.name}`

  const storage_result = await uploadFileToStorage({
    file,
    path: storage_path,
  })

  const file_record = await createFile({
    name: file.name,
    type: file.type,
    size: file.size,
    storage_path: storage_result.path,
    project_id: project_id || null,
    embedding_count: 0,
  })

  const { ids, translated_content } = await createTextEmbeddings({
    content: text,
    metadata: {
      file_name: file.name,
      file_type: file.type,
      project_id: project_id || null,
      file_id: file_record.id,
    },
  })

  await updateFile(file_record.id, {
    embedding_count: ids.length,
    translated_content,
  })

  return {
    file: file_record,
    embedding_count: ids.length,
  }
}

export const deleteFileWithEmbeddings = async (file_id: string) => {
  const file_record = await getFile(file_id)

  if (!file_record) {
    throw new Error(`File not found: ${file_id}`)
  }

  await deleteFile(file_id)

  await deleteFileFromStorage(file_record.storage_path)
}
