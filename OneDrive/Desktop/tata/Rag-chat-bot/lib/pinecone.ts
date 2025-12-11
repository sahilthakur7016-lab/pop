import { Pinecone } from "@pinecone-database/pinecone";

let pineconeInstance: Pinecone | null = null;

export const getPineconeClient = async () => {
  if (pineconeInstance) {
    return pineconeInstance;
  }

  if (!process.env.PINECONE_API_KEY) {
    throw new Error("PINECONE_API_KEY is not set in environment variables");
  }

  pineconeInstance = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY,
  });

  return pineconeInstance;
};

export const getPineconeIndex = async () => {
  const client = await getPineconeClient();
  const indexName = process.env.PINECONE_INDEX || "resume-rag";

  if (!indexName) {
    throw new Error("PINECONE_INDEX is not set in environment variables");
  }

  return client.index(indexName);
};

