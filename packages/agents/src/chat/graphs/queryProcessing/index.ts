import { StateGraph, END, START } from "@langchain/langgraph";
import { StateAnnotation } from "../../state";
import type { State } from "../../state";
import search from "../../agents/search";
import answerQuery from "../../agents/answerQuery";

const checkSearchResults = (state: State) => {
  const search_results = state.search_results;

  return !search_results.length ? "end" : "answer";
};

export const queryProcessingGraph = new StateGraph(StateAnnotation)
  .addNode("search", search)
  .addNode("answer_query", answerQuery)
  .addEdge(START, "search")
  .addConditionalEdges("search", checkSearchResults, {
    end: END,
    answer: "answer_query",
  })
  .addEdge("answer_query", END)
  .compile();
