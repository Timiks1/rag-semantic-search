import { createEmbeddingModel } from "./createEmbeddingModel";
import { matchEmbeddings, hybridSearch } from "@repo/data/embeddings";
import { expandContextWindow } from "./expandContext";

export interface SearchParams {
  query: string;
  limit?: number;
  filter?: Record<string, unknown>;
  expandContext?: boolean;
  contextWindow?: number;
}

export const similaritySearch = async (params: SearchParams) => {
  const { query, limit = 5, filter = {}, contextWindow = 1 } = params;

  const embeddings = createEmbeddingModel();

  const query_embedding = await embeddings.embedQuery(query);

  const results = await hybridSearch({
    query_embedding,
    search_query: query,
    match_count: limit,
    filter,
  });

  const mapped_results = results.map((result) => ({
    content: result.content,
    metadata: result.metadata,
    similarity: Math.max(result.similarity, result.combined_score * 10),
  }));

  const expanded = await expandContextWindow(mapped_results, contextWindow);

  return expanded;
};

export const similaritySearchWithScore = async (params: SearchParams) => {
  const results = await similaritySearch(params);

  return results.map((result) => ({
    content: result.content,
    metadata: result.metadata,
    similarity: result.similarity,
  }));
};
