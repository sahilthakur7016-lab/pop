import { ChatOpenAI } from "@langchain/openai";

export const getLLM = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set in environment variables");
  }

  return new ChatOpenAI({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: process.env.OPENAI_MODEL || "gpt-4o-mini",
    temperature: 0.7,
    streaming: true,
  });
};

