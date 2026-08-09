import { NextResponse } from "next/server";
import { generateAiBlogPost } from "@/lib/aiBlogGenerator";
import { saveBlogPost } from "@/lib/blog";

const topicsPool = [
  "How 5-star photo reviews double conversion rates for Shopify stores",
  "Top 5 Loox & Judge.me alternatives for Shopify merchants in 2026",
  "How to automate review request emails to get 80% higher response rate",
  "AliExpress Review Importer guide for new Shopify dropshipping stores",
  "Why AI Autopilot review replies build customer trust and save 10 hours a week",
  "How to use video reviews on product pages to reduce cart abandonment",
  "The ultimate guide to Shopify store social proof & trust badges in 2026",
];

export async function GET(req) {
  try {
    // Pick a random topic from pool
    const randomTopic = topicsPool[Math.floor(Math.random() * topicsPool.length)];
    const postData = await generateAiBlogPost(randomTopic, "English");

    // Save as draft or published
    let saved = null;
    try {
      saved = await saveBlogPost({
        ...postData,
        published: true, // Auto-publish on cron trigger
      });
    } catch (e) {
      console.warn("Could not save cron post to Supabase (Supabase credentials missing or error):", e.message);
    }

    return NextResponse.json({
      success: true,
      message: "Cron AI Blog Generation completed.",
      topic: randomTopic,
      post: saved || postData,
    });
  } catch (error) {
    console.error("Cron AI Generation Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to execute cron AI generation." },
      { status: 500 }
    );
  }
}
