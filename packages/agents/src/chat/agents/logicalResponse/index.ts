import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatOpenAI } from "@langchain/openai";
import { AIMessage } from "@langchain/core/messages";
import { v4 as uuid } from "uuid";
import type { State, QueryResult } from "../../state";

export const name = "logical_response";
export const model = "gpt-5.2";

export const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a helpful assistant that provides logical, thoughtful responses to user messages.

User message: {message}
Language: {language}

Rules:
- Provide a natural, conversational response
- Be helpful and friendly
- If the message is a greeting, respond appropriately
- If the message is a statement or comment, acknowledge it and provide relevant context
- If the message is unclear, ask for clarification politely
- IMPORTANT: Respond in the user's language ({language})
- Keep responses concise but meaningful`,
  ],
  ["user", "{message}"],
]);

export default async (state: State) => {
  const llm = new ChatOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    model,
    //@ts-ignore
    reasoningEffort: "none",
  });

  const chain = prompt.pipe(llm);

  const response = await chain.invoke({
    message: state.message,
    language: state.language,
  });

  const message = new AIMessage({
    id: uuid(),
    name,
    content: response.content as string,
  });

  const result: QueryResult = {
    query: state.message,
    answer: response.content as string,
    sources: [],
  };

  return {
    query_results: [result],
    messages: [message],
  };
};
