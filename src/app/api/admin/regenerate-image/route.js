import { NextResponse } from "next/server";
import { generateGoogleVertexAiImagenImage } from "@/lib/aiBlogGenerator";

export async function POST(req) {
  try {
    const body = await req.json();
    const { prompt, slug = "custom", imageType = "cover" } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required to generate AI image." },
        { status: 400 }
      );
    }

    const logs = [];
    const result = await generateGoogleVertexAiImagenImage(prompt, slug, imageType, logs);

    return NextResponse.json({
      success: true,
      url: result.url,
      modelUsed: result.modelUsed,
      logs,
    });
  } catch (error) {
    console.error("Regenerate Image API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate image." },
      { status: 500 }
    );
  }
}
