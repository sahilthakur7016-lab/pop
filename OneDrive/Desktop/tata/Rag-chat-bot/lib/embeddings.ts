import { OpenAIEmbeddings } from "@langchain/openai";

export const getEmbeddings = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set in environment variables");
  }

  return new OpenAIEmbeddings({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: process.env.EMBEDDING_MODEL || "text-embedding-3-small",
  });
};

