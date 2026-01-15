import { AIMessage } from "@langchain/core/messages";
import { v4 as uuid } from "uuid";
import type { State, QueryResult } from "../../state";

export const name = "fallback";

export default async (state: State) => {
  const language_responses: Record<string, string> = {
    en: "I apologize, but I couldn't find relevant information in the documents to answer your question. Please try rephrasing your question or upload more documents.",
    ru: "Извините, но я не смог найти релевантную информацию в документах для ответа на ваш вопрос. Попробуйте переформулировать вопрос или загрузите больше документов.",
    es: "Lo siento, pero no pude encontrar información relevante en los documentos para responder a tu pregunta. Por favor, intenta reformular tu pregunta o sube más documentos.",
    fr: "Désolé, mais je n'ai pas pu trouver d'informations pertinentes dans les documents pour répondre à votre question. Veuillez reformuler votre question ou télécharger plus de documents.",
    de: "Es tut mir leid, aber ich konnte keine relevanten Informationen in den Dokumenten finden, um Ihre Frage zu beantworten. Bitte versuchen Sie, Ihre Frage umzuformulieren oder weitere Dokumente hochzuladen.",
  };

  const answer = language_responses[state.language] || language_responses.en!;

  const message = new AIMessage({
    id: uuid(),
    name,
    content: answer,
  });

  const result: QueryResult = {
    query: state.message,
    answer,
    sources: [],
  };

  return {
    query_results: [result],
    messages: [message],
  };
};
