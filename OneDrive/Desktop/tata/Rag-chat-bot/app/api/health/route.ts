import { NextResponse } from "next/server";
import { getPineconeIndex } from "@/lib/pinecone";

export async function GET() {
  try {
    const index = await getPineconeIndex();
    const stats = await index.describeIndexStats();
    
    return NextResponse.json({
      status: "healthy",
      pinecone: {
        connected: true,
        totalVectors: stats.totalRecordCount || 0,
      },
      openai: {
        configured: !!process.env.OPENAI_API_KEY,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

