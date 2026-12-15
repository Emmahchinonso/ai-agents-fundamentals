import { readFIle, writeFile, deleteFile, listFiles } from "./file.ts";

// All tools combined for the agent
export const tools = {
  readFIle,
  writeFile,
  deleteFile,
  listFiles,
};

export { readFIle, writeFile, listFiles, deleteFile } from "./file.ts";
