import { supabase } from '@repo/supabase/client'
import type { FileInsert, FileRow, FileUpdate } from '@repo/supabase/types'

export const createFile = async (file: FileInsert) => {
  const { data, error } = await supabase
    .from('files')
    .insert(file)
    .select()
    .single()

  if (error) throw error

  return data
}

export const getFile = async (id: string): Promise<FileRow | null> => {
  const { data, error } = await supabase
    .from('files')
    .select()
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null
    }
    throw error
  }

  return data
}

export const getFiles = async (filter?: {
  project_id?: string
}) => {
  let query = supabase
    .from('files')
    .select()
    .order('created_at', { ascending: false })

  if (filter?.project_id) {
    query = query.eq('project_id', filter.project_id)
  }

  const { data, error } = await query

  if (error) throw error

  return data
}

export const updateFile = async (id: string, updates: FileUpdate) => {
  const { data, error } = await supabase
    .from('files')
    .update(updates as any)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  return data
}

export const deleteFile = async (id: string) => {
  const { error } = await supabase
    .from('files')
    .delete()
    .eq('id', id)

  if (error) throw error
}

export const uploadFileToStorage = async (params: {
  file: File
  path: string
}) => {
  const { file, path } = params

  const { data, error } = await supabase.storage
    .from('files')
    .upload(path, file, {
      upsert: false,
    })

  if (error) throw error

  return data
}

export const deleteFileFromStorage = async (path: string) => {
  const { error } = await supabase.storage
    .from('files')
    .remove([path])

  if (error) throw error
}

export const getFileUrl = (path: string) => {
  const { data } = supabase.storage
    .from('files')
    .getPublicUrl(path)

  return data.publicUrl
}
