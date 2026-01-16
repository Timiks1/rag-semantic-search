import { supabase } from "@repo/supabase/client";

export const getEmbeddings = async (filter?: {
  project_id?: string;
  resource?: string;
  resource_id?: string;
  file_name?: string;
  file_id?: string;
}) => {
  const baseQuery = supabase.from("embeddings").select();

  const queryWithProjectId = filter?.project_id
    ? baseQuery.eq("project_id", filter.project_id)
    : baseQuery;

  const queryWithResource = filter?.resource
    ? queryWithProjectId.eq("resource", filter.resource)
    : queryWithProjectId;

  const queryWithResourceId = filter?.resource_id
    ? queryWithResource.eq("resource_id", filter.resource_id)
    : queryWithResource;

  const queryWithFileName = filter?.file_name
    ? queryWithResourceId.eq("file_name", filter.file_name)
    : queryWithResourceId;

  const finalQuery = filter?.file_id
    ? queryWithFileName.eq("file_id", filter.file_id)
    : queryWithFileName;

  const { data, error } = await finalQuery;

  if (error) throw error;

  return data;
};

export const deleteEmbeddings = async (filter: {
  resource?: string;
  resource_id?: string | string[];
  file_name?: string;
  project_id?: string;
}) => {
  const baseQuery = supabase.from("embeddings").delete();

  const queryWithResource = filter.resource
    ? baseQuery.eq("resource", filter.resource)
    : baseQuery;

  const queryWithResourceId = filter.resource_id
    ? Array.isArray(filter.resource_id)
      ? queryWithResource.in("resource_id", filter.resource_id)
      : queryWithResource.eq("resource_id", filter.resource_id)
    : queryWithResource;

  const queryWithFileName = filter.file_name
    ? queryWithResourceId.eq("file_name", filter.file_name)
    : queryWithResourceId;

  const finalQuery = filter.project_id
    ? queryWithFileName.eq("project_id", filter.project_id)
    : queryWithFileName;

  const { error } = await finalQuery;

  if (error) throw error;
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
