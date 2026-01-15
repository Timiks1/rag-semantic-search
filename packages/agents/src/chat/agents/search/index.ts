import { AIMessage } from "@langchain/core/messages";
import { v4 as uuid } from "uuid";
import type { State } from "../../state";
import { similaritySearch } from "../../../embeddings/search";

export const name = "search";

export default async (state: State) => {
  const query = state.item as string;

  const filter: Record<string, unknown> = {};

  if (state.project_id) {
    filter.project_id = state.project_id;
  }

  if (state.file_name) {
    filter.file_name = state.file_name;
  }

  const search_results = await similaritySearch({
    query,
    limit: 10,
    filter,
    expandContext: true,
    contextWindow: 1,
  });

  const relevant_results = search_results.map((result) => ({
    ...result,
    metadata: {
      ...result.metadata,
      query,
    },
  }));

  const message = new AIMessage({
    id: uuid(),
    name,
    content: `Found ${relevant_results.length} relevant results for query: "${query}"`,
    additional_kwargs: {
      query,
      results_count: relevant_results.length,
    },
  });

  return {
    item: query,
    messages: [message],
    search_results: relevant_results,
  };
};
