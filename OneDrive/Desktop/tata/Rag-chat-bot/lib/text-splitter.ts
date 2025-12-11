import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

export const getTextSplitter = () => {
  return new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
    separators: ["\n\n", "\n", ". ", " ", ""],
  });
};

