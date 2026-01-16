import { supabase } from "@repo/supabase/client";
import type { FileInsert, FileRow, FileUpdate } from "@repo/supabase/types";

export const createFile = async (file: FileInsert) => {
  const { data, error } = await supabase
    .from("files")
    .insert(file as never)
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const getFile = async (id: string) => {
  const { data, error } = await supabase
    .from("files")
    .select()
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
};

export const getFiles = async (filter?: { project_id?: string }) => {
  const query = supabase
    .from("files")
    .select()
    .order("created_at", { ascending: false });

  const finalQuery = filter?.project_id
    ? query.eq("project_id", filter.project_id)
    : query;

  const { data, error } = await finalQuery;

  if (error) throw error;

  return data;
};

export const updateFile = async (id: string, updates: FileUpdate) => {
  const { data, error } = await supabase
    .from("files")
    .update(updates as never)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const deleteFile = async (id: string) => {
  const { error } = await supabase.from("files").delete().eq("id", id);

  if (error) throw error;
};

export const uploadFileToStorage = async (params: {
  file: File;
  path: string;
}) => {
  const { file, path } = params;

  const { data, error } = await supabase.storage
    .from("files")
    .upload(path, file, {
      upsert: false,
    });

  if (error) throw error;

  return data;
};

export const deleteFileFromStorage = async (path: string) => {
  const { error } = await supabase.storage.from("files").remove([path]);

  if (error) throw error;
};
