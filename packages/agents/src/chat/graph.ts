import { StateGraph, END, START, Send } from "@langchain/langgraph";
import { StateAnnotation } from "./state";
import type { State } from "./state";
import createQueries from "./agents/createQueries";
import { queryProcessingGraph } from "./graphs/queryProcessing";
import logicalResponse from "./agents/logicalResponse";
import fallback from "./agents/fallback";

const routeFromCreateQueries = (state: State) => {
  const queries = state.queries;

  if (!queries.length) {
    return "logical_response";
  }

  return queries.map(
    (query) => new Send("query_processing", { ...state, item: query })
  );
};

const checkResults = (state: State) => {
  const results = state.query_results;

  if (!results.length) {
    return "fallback";
  }

  return "end";
};

export const chatGraph = new StateGraph(StateAnnotation)
  .addNode("create_queries", createQueries)
  .addNode("query_processing", queryProcessingGraph)
  .addNode("logical_response", logicalResponse)
  .addNode("fallback", fallback)
  .addEdge(START, "create_queries")
  .addConditionalEdges("create_queries", routeFromCreateQueries)
  .addConditionalEdges("query_processing", checkResults, {
    fallback: "fallback",
    end: END,
  })
  .addEdge("logical_response", END)
  .addEdge("fallback", END)
  .compile();
