import { tool } from "ai";
import { z } from "zod";
import fs from "node:fs/promises";
import nodePath from "node:path";

export const readFIle = tool({
  description:
    "Read the full contents of a file at a given path, always use this to read a file",
  inputSchema: z.object({
    path: z.string().describe("The path tot he file to read"),
  }),
  execute: async ({ path }) => {
    try {
      const content = await fs.readFile(path, "utf-8");
      return content;
    } catch (error) {
      return `There was an error reding the file, here is the native error form node.js: ${error}`;
    }
  },
});

export const writeFile = tool({
  description:
    "write content to a file at a specified given path. Creates the new file if it doesn't exist and will overwrite the file if it does.",
  inputSchema: z.object({
    path: z.string().describe("The path to the file you are to write to"),
    content: z.string().describe("The content to write to the file"),
  }),
  execute: async ({ path, content }) => {
    try {
      const dir = nodePath.dirname(path);
      await fs.mkdir(dir, { recursive: true });

      await fs.writeFile(path, content, "utf-8");
      return `Successfully wrote ${content.length} characters to ${path}.`;
    } catch (error) {
      return `Was not able to write to the file at that path, here is the node error: ${error}`;
    }
  },
});

export const listFiles = tool({
  description:
    "List all the files and directories in the specified directory path",
  inputSchema: z.object({
    directory: z
      .string()
      .describe("The directory path to list the contents of")
      .default("."),
  }),
  execute: async ({ directory }) => {
    try {
      const entries = await fs.readdir(directory, { withFileTypes: true });
      const items = entries.map((entry) => {
        const type = entry.isDirectory() ? "[dir]" : "[file]";
        return `${type} ${entry.name}`;
      });
      return items.length > 0
        ? items.join("\n")
        : `Directory ${directory} is empty`;
    } catch (error) {
      return `Could not list the contents in this directory. here is the node.js error: ${error}`;
    }
  },
});

export const deleteFile = tool({
  description:
    "Delete a file at a given path, use with caution as this is very destructive and can't be recovered",
  inputSchema: z.object({
    path: z.string().describe("The path to the file you want to delete"),
  }),
  execute: async ({ path }) => {
    try {
      await fs.unlink(path);
      return `Successfully deleted the file at ${path}`;
    } catch (error) {
      return `Could not deete the fie. Here is the node.js error: ${error}`;
    }
  },
});
