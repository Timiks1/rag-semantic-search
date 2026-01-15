import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatOpenAI } from "@langchain/openai";
import { AIMessage } from "@langchain/core/messages";
import { v4 as uuid } from "uuid";
import type { State } from "../../state";
import { schema } from "./schema";

export const name = "create_queries";
export const temperature = 0;
export const model = "gpt-4o-mini";

export const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `Detect the language and extract search queries from the user message.

Rules:
- Detect the language code (ISO 639-1) of the user message
- ONLY extract queries if the message contains actual QUESTIONS or requests for information
- If message is a greeting, statement, comment, or acknowledgment - return EMPTY queries array
- If message has ONE question - return ONE query
- If message has MULTIPLE distinct questions - return separate query for each
- Do NOT break simple questions into multiple queries
- Translate queries to English for semantic search
- Keep queries clear and concise
- Add context to vague questions (e.g., "who won?" → "who won the Vietnam War?")
- Expand generic terms (e.g., "the war" → "Vietnam War")

Examples with queries:
- "What is RAG?" → 1 query: ["What is RAG?"]
- "Tell me about Vietnam War" → 1 query: ["Tell me about Vietnam War"]
- "Who won the war?" → 1 query: ["Who won the Vietnam War?"]
- "When did it start?" → 1 query: ["When did the Vietnam War start?"]
- "What is RAG and how does it work?" → 1 query: ["What is RAG and how does it work?"]
- "What is RAG? How does it work? When was it invented?" → 3 queries: ["What is RAG?", "How does RAG work?", "When was RAG invented?"]

Examples without queries (return empty array):
- "Привет" → 0 queries: []
- "Hello" → 0 queries: []
- "Спасибо" → 0 queries: []
- "Thank you" → 0 queries: []
- "Хорошо" → 0 queries: []
- "OK" → 0 queries: []
- "Понятно" → 0 queries: []
- "I see" → 0 queries: []`,
  ],
  ["user", "{message}"],
]);

export default async (state: State) => {
  const llm = new ChatOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    model,
    temperature,
  }).withStructuredOutput(schema);

  const chain = prompt.pipe(llm);

  const result = await chain.invoke({
    message: state.message,
  });

  const message = new AIMessage({
    id: uuid(),
    name,
    content: `Detected language: ${result.language}, Extracted ${result.queries.length} queries`,
    additional_kwargs: {
      structured_output: result,
    },
  });

  return {
    language: result.language,
    queries: result.queries,
    messages: [message],
  };
};
