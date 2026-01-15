import { chatGraph } from "./graph";
import type { State, QueryResult } from "./state";

export interface ChatParams {
  message: string;
  project_id?: string;
  file_name?: string;
}

export const chat = async (params: ChatParams) => {
  const { message, project_id, file_name } = params;

  const result = (await chatGraph.invoke({
    message,
    project_id: project_id ?? null,
    file_name: file_name ?? null,
  })) as State;

  const results = result.query_results;

  return {
    results: results.map((result: QueryResult) => ({
      query: result.query,
      answer: result.answer,
      sources: result.sources,
    })),
    language: result.language,
  };
};
