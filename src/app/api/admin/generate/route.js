import { NextResponse } from "next/server";
import { generateAiBlogPost } from "@/lib/aiBlogGenerator";

export async function POST(req) {
  try {
    const body = await req.json();
    const { prompt, language = "English" } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt topic is required." },
        { status: 400 }
      );
    }

    const generatedPost = await generateAiBlogPost(prompt, language);
    return NextResponse.json({ success: true, post: generatedPost });
  } catch (error) {
    console.error("AI Generation API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate AI post." },
      { status: 500 }
    );
  }
}
