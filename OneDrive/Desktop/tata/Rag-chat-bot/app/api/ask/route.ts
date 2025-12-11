import { NextRequest, NextResponse } from "next/server";
import { generateRAGResponse } from "@/lib/rag-chain";

export async function POST(req: NextRequest) {
  try {
    const { question, stream } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { error: "Question is required and must be a string" },
        { status: 400 }
      );
    }

    if (stream) {
      // Streaming response
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            await generateRAGResponse(question, (token) => {
              try {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token })}\n\n`));
              } catch (e) {
                console.error("Error encoding token:", e);
              }
            });
            controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
            controller.close();
          } catch (error) {
            console.error("Streaming error:", error);
            const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
            try {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
              );
              controller.enqueue(encoder.encode(`data: [DONE]\n\n`));
              controller.close();
            } catch (e) {
              controller.error(error);
            }
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        },
      });
    } else {
      // Non-streaming response
      const answer = await generateRAGResponse(question);
      return NextResponse.json({ answer });
    }
  } catch (error) {
    console.error("RAG query error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to process question",
      },
      { status: 500 }
    );
  }
}

