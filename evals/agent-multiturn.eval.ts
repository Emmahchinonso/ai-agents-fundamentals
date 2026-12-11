import { evaluate } from "@lmnr-ai/lmnr";
import { toolOrderCorrect, toolsAvoided, llmJudge } from "./evaluators.ts";

import type {
  MultiTurnEvalData,
  MultiTurnTarget,
  MultiTurnResult,
  MultiTurnDatasetEntry,
} from "./types.ts";

import dataset from "./data/agent-multiturn.json" with { type: "json" };
import { multiTurnWithMocks } from "./executors.ts";

const executor = async (data: unknown) => {
  return multiTurnWithMocks(data as MultiTurnEvalData);
};

evaluate({
  data: dataset as any,
  executor,
  evaluators: {
    outputQuality: async (output: any, target: any) => {
      if (!target) return 1;
      return llmJudge(output, target);
    },
  },
  config: {
    projectApiKey: process.env.LMNR_PROJECT_API_KEY,
  },
  groupName: "agent-multi-turn",
});
