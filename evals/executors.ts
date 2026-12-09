import { generateText, stepCountIs, tool, type ToolSet } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

import type {
  EvalData,
  SingleTurnResult,
  MultiTurnEvalData,
  MultiTurnResult,
} from "./types.ts";
import { buildMessages } from "./utils.ts";

const TOOL_DEFINITIONS: Record<string, any> = {
  readFile: {
    description: "Read the contents of a file at the specifiefd path",
    parameters: z.object({
      path: z.string().describe("The path to the file that you want to read"),
    }),
  },
  writeFile: {
    description: "Write content to a file at the specified path",
    parameters: z.object({
      path: z
        .string()
        .describe("The path to the file that you want to write to"),
      content: z.string().describe("The content you want to write to the file"),
    }),
  },
  listFiles: {
    description: "List all files in a directory",
    parameters: z.object({
      path: z
        .string()
        .describe("The path to the directory that you want to list files in"),
    }),
  },
  deleteFile: {
    description: "Delete a file at the specified path",
    parameters: z.object({
      path: z.string().describe("The path to the file that you want to delete"),
    }),
  },
  runCommand: {
    description:
      "Execute a shell command on the local machine and return the output",
    parameters: z.object({
      command: z.string().describe("The shell command to execute"),
    }),
  },
};

export const singleTurnExecutorWithMock = async (data: EvalData): Promise<SingleTurnResult> => {
  const messages = buildMessages(data);

  const tools: ToolSet = {};
  for (const toolName of data.tools) {
    const def = TOOL_DEFINITIONS[toolName];

    if (def) {
      tools[toolName] = tool({
        description: def.description,
        inputSchema: def.parameters,
      });
    }
  }

  const { toolCalls } = await generateText({
    model: openai(data.config?.model ?? "gpt-5-mini"),
    messages,
    tools,
    stopWhen: stepCountIs(1),
    temperature: data.config?.temperature ?? undefined,
  });

  const calls = toolCalls.map((tc) => ({
    toolName: tc.toolName,
    args: tc.input,
  }));

  const toolNames = toolCalls.map((tc) => tc.toolName);

  return { calls, toolNames, selectedAny: toolNames.length > 0 };
};
