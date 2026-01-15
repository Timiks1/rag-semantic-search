import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatOpenAI } from "@langchain/openai";
import { AIMessage } from "@langchain/core/messages";
import { v4 as uuid } from "uuid";
import type { State, QueryResult } from "../../state";

export const name = "answer_query";
export const model = "gpt-5.2";

export const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a helpful assistant that answers specific questions based on provided context.

Context:
{context}

Original user message: {original_message}

Answer the specific query: "{query}"

Rules:
- Base your answer strictly on the provided context
- Be concise and specific to the query
- If context lacks information, state this clearly
- Reference specific parts of context when relevant
- IMPORTANT: Answer in the user's language ({language})`,
  ],
  ["user", "{query}"],
]);

export default async (state: State) => {
  const search_results = state.search_results;

  if (!search_results.length) {
    return {
      query_results: [],
      messages: [],
    };
  }

  const query = search_results.at(0)!.metadata.query as string;

  const context = search_results.map((result) => result.content).join("\n\n");

  const llm = new ChatOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    model,
    //@ts-ignore
    reasoningEffort: "none",
  });

  const chain = prompt.pipe(llm);

  const response = await chain.invoke({
    context,
    query,
    original_message: state.message,
    language: state.language,
  });

  const message = new AIMessage({
    id: uuid(),
    name,
    content: response.content as string,
    additional_kwargs: {
      query,
    },
  });

  const result: QueryResult = {
    query,
    answer: response.content as string,
    sources: search_results,
  };

  return {
    query_results: [result],
    messages: [message],
  };
};
