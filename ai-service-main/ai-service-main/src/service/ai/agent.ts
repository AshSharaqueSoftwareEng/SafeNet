import { StateGraph, START, END } from "@langchain/langgraph";
import { llmCall, shouldContinue, toolNode } from "./utility/node";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import { pool } from "../db";
import { MessagesState } from "./utility/state";

const checkpointer = new PostgresSaver(pool);

const workflow = new StateGraph(MessagesState)
  .addNode("llmCall", llmCall)
  .addNode("toolNode", toolNode)
  .addEdge(START, "llmCall")
  .addConditionalEdges("llmCall", shouldContinue, ["toolNode", END])
  .addEdge("toolNode", "llmCall");

type AgentState = { runnable: any; persistent: boolean };
let agentPromise: Promise<AgentState> | null = null;

async function initAgent(): Promise<AgentState> {
  try {
    await checkpointer.setup();
    return { runnable: workflow.compile({ checkpointer }), persistent: true };
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    console.warn(`Postgres unavailable; using in-memory state only (${details}).`);
    return { runnable: workflow.compile(), persistent: false };
  }
}

function getAgent(): Promise<AgentState> {
  if (!agentPromise) agentPromise = initAgent();
  return agentPromise;
}

export async function getRunnable() {
  return (await getAgent()).runnable;
}

export async function getChatHistory(threadId: string) {
  const agent = await getAgent();
  if (!agent.persistent) return [];
  const state = await agent.runnable.getState({ configurable: { thread_id: threadId } });
  return state.values.messages ?? [];
}

export async function clearChatHistory(threadId: string): Promise<boolean> {
  const agent = await getAgent();
  if (!agent.persistent) return false;
  await checkpointer.deleteThread(threadId);
  return true;
}
