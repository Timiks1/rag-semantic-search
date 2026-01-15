import { supabase } from "@repo/supabase/client";
import type {
  EmbeddingInsert,
  EmbeddingRow,
  MatchEmbeddingsResult,
} from "@repo/supabase/types";

export const createEmbedding = async (embedding: EmbeddingInsert) => {
  const { data, error } = await supabase
    .from("embeddings")
    .insert(embedding as never)
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const createEmbeddings = async (embeddings: EmbeddingInsert[]) => {
  const { data, error } = await supabase
    .from("embeddings")
    .insert(embeddings as never[])
    .select();

  if (error) throw error;

  return data;
};

export const getEmbedding = async (id: number) => {
  const { data, error } = await supabase
    .from("embeddings")
    .select()
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
};

export const getEmbeddings = async (filter?: {
  project_id?: string;
  resource?: string;
  resource_id?: string;
  file_name?: string;
  file_id?: string;
}) => {
  let query = supabase.from("embeddings").select();

  if (filter?.project_id) {
    query = query.eq("project_id", filter.project_id);
  }

  if (filter?.resource) {
    query = query.eq("resource", filter.resource);
  }

  if (filter?.resource_id) {
    query = query.eq("resource_id", filter.resource_id);
  }

  if (filter?.file_name) {
    query = query.eq("file_name", filter.file_name);
  }

  if (filter?.file_id) {
    query = query.eq("file_id", filter.file_id);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
};

export const deleteEmbedding = async (id: number) => {
  const { error } = await supabase.from("embeddings").delete().eq("id", id);

  if (error) throw error;
};

export const deleteEmbeddings = async (filter: {
  resource?: string;
  resource_id?: string | string[];
  file_name?: string;
  project_id?: string;
}) => {
  let query = supabase.from("embeddings").delete();

  if (filter.resource) {
    query = query.eq("resource", filter.resource);
  }

  if (filter.resource_id) {
    if (Array.isArray(filter.resource_id)) {
      query = query.in("resource_id", filter.resource_id);
    } else {
      query = query.eq("resource_id", filter.resource_id);
    }
  }

  if (filter.file_name) {
    query = query.eq("file_name", filter.file_name);
  }

  if (filter.project_id) {
    query = query.eq("project_id", filter.project_id);
  }

  const { error } = await query;

  if (error) throw error;
};

export const matchEmbeddings = async (params: {
  query_embedding: number[];
  match_count?: number;
  filter?: Record<string, unknown>;
}) => {
  const { query_embedding, match_count = 5, filter = {} } = params;

  const { data, error } = await supabase.rpc("match_embeddings", {
    query_embedding,
    match_count,
    filter,
  } as never);

  if (error) throw error;

  return data as MatchEmbeddingsResult[];
};

export const hybridSearch = async (params: {
  query_embedding: number[];
  search_query: string;
  match_count?: number;
  filter?: Record<string, unknown>;
}) => {
  const {
    query_embedding,
    search_query,
    match_count = 5,
    filter = {},
  } = params;

  const { data, error } = await supabase.rpc("hybrid_search", {
    query_embedding,
    search_query,
    match_count,
    filter,
  } as never);

  if (error) throw error;

  return data as Array<{
    id: number;
    content: string;
    metadata: Record<string, unknown>;
    similarity: number;
    rank: number;
    combined_score: number;
  }>;
};
