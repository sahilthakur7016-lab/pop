import { NextResponse } from "next/server";
import { indexDocuments } from "@/lib/index-data";

export async function GET() {
  try {
    const result = await indexDocuments();

    const { success, filesProcessed, totalChunks, errors } = result;

    // If indexing finished but some files had issues, mark as failed
    if (!success) {
      return NextResponse.json(
        {
          success: false,
          message:
            errors && errors.length > 0
              ? errors[0]
              : "Indexing completed with errors",
          filesProcessed,
          totalChunks,
          errors,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Indexing completed successfully!",
      filesProcessed,
      totalChunks,
    });
  } catch (error) {
    console.error("Indexing error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Indexing failed",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return GET();
}

