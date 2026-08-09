import { GoogleGenAI } from "@google/genai";
import { searchYouTubeVideo } from "@/lib/youtubeSearch";
import { uploadImageToSupabaseStorage } from "@/lib/supabaseStorage";

let aiInstance = null;
let vertexInstance = null;

function getAiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
    if (apiKey) {
      aiInstance = new GoogleGenAI({ apiKey });
    }
  }
  return aiInstance;
}

function getVertexClient() {
  if (!vertexInstance) {
    try {
      vertexInstance = new GoogleGenAI({
        vertexai: true,
        project: process.env.GOOGLE_CLOUD_PROJECT || "ai-review-generator-499512",
        location: process.env.GOOGLE_CLOUD_LOCATION || "us-central1",
      });
    } catch (e) {
      console.warn("Failed to initialize Vertex AI client:", e.message);
    }
  }
  return vertexInstance;
}

/**
 * Dynamic High-Quality AI Image Generator (Enforced 16:9 Landscape)
 * Generates unique, topic-relevant landscape images without squishing or broken links.
 */
function generateDynamicAiImageUrl(promptText, width = 1200, height = 675) {
  const cleanPrompt = encodeURIComponent(
    `cinematic landscape photography 16:9 aspect ratio, wide angle ecommerce ${promptText}, high resolution, 8k, modern clean aesthetic, no vertical distortion`
  );
  const seed = Math.floor(Math.random() * 900000) + 100000;
  return `https://image.pollinations.ai/prompt/${cleanPrompt}?width=${width}&height=${height}&seed=${seed}&nologo=true`;
}

export async function generateAiBlogPost(topicPrompt, userLanguage = "English") {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
  const vertexProject = process.env.GOOGLE_CLOUD_PROJECT || "ai-review-generator-499512";
  const vertexLocation = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";

  // 3-Phase GEO & Real-Time Google Search Grounded Prompt
  const systemPrompt = `You are an elite eCommerce SaaS & Generative Engine Optimization (GEO) Content Specialist writing for Trustie Reviews (the premier AI-Powered Shopify product reviews & social proof app).

Use REAL-TIME Google Search Grounding to generate an extraordinary, highly indexed blog post on:
"${topicPrompt}"

Language Requirements:
- Write the ENTIRE article in ${userLanguage}.

---

### PHASE 1: REAL-TIME GOOGLE SEARCH INTENT & "PEOPLE ALSO ASK" DISCOVERY
Perform a live web search retrieval to identify the TOP real Google search queries and "People Also Ask" (PAA) questions currently asked by eCommerce merchants regarding "${topicPrompt}".

---

### PHASE 2: HIGH-AUTHORITY ARTICLE GENERATION
Construct an in-depth, scannable, editorial-grade article specifically structured around answering these real Google search questions.

Content Quality & Structure Guidelines:
1. **Compelling Opening**: Start with a high-converting opening \`<p class="lead">\` paragraph.
2. **Search-Oriented Headings**: Use 4-6 detailed \`<h2>\` section headings that directly answer real buyer/merchant questions. Use \`<h3>\` subheadings where appropriate.
3. **Scannability**: Keep paragraphs short (2-3 sentences max). Use bold text (\`<strong>\`) for key metrics, takeaways, and terminology.
4. **Rich Callout Components**:
   - Include \`<div class="pro-tip-box">💡 <strong>Pro Tip:</strong> Actionable advice for Shopify store owners</div>\`
   - Include \`<div class="takeaway-box">🎯 <strong>Key Insight:</strong> Strategic growth insight</div>\`
   - Include \`<blockquote class="editorial-quote">"Inspiring expert quote..."</blockquote>\`
5. **Google AI Overview (GEO Direct Answer)**: Craft a concise 2-3 sentence high-authority answer specifically designed for Google AI Overviews.
6. **Schema.org FAQ Section**: Provide 3-4 real Google "People Also Ask" questions and detailed answers.

---

### PHASE 3: CONTENT-AWARE 16:9 LANDSCAPE IMAGE PROMPTS
Based on the exact article text generated in Phase 2:
- Provide a highly specific prompt in "coverImagePrompt" describing a 16:9 landscape hero image matching the main article theme.
- Provide 1 or 2 specific visual prompts in "inArticleImagePrompts" describing 16:9 landscape section images tailored to the generated \`<h2>\` sections.

Return ONLY a raw JSON object matching this EXACT structure (no markdown backticks):
{
  "title": "String (Engaging, SEO-optimized title)",
  "slug": "String (url-friendly-slug-with-hyphens)",
  "excerpt": "String (Meta description, 140-160 characters)",
  "category": "String (e.g. Shopify Growth, Social Proof, Conversion Optimization)",
  "readTime": "String (e.g. 6 min read)",
  "coverImagePrompt": "String (Detailed prompt describing a 16:9 landscape hero image)",
  "inArticleImagePrompts": ["String 1 (Prompt for section 1 image)", "String 2 (Prompt for section 2 image)"],
  "youtubeSearchQuery": "String (Specific query to search real YouTube videos)",
  "directAnswer": "String (High-authority 2-3 sentence summary specifically crafted for Google AI Overviews)",
  "keyTakeaways": ["Key Takeaway 1", "Key Takeaway 2", "Key Takeaway 3"],
  "content": "String (Rich HTML content with h2, h3, p.lead, ul, li, div.pro-tip-box, div.takeaway-box, blockquote.editorial-quote tags)",
  "faqs": [
    {
      "question": "String (Real Google People Also Ask question)",
      "answer": "String (Detailed answer)"
    }
  ]
}`;

  let postData = null;

  // Level 1: Try direct Gemini REST API with Real-time Google Search Grounding Tool
  if (apiKey) {
    const models = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-2.5-flash", "gemini-1.5-pro"];

    for (const modelName of models) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemPrompt }] }],
              tools: [{ googleSearch: {} }], // Enable Real-Time Live Google Search Grounding!
              generationConfig: {
                responseMimeType: "application/json",
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            postData = parseAiJson(text, topicPrompt);
            break;
          }
        } else {
          // If googleSearch tool is unsupported in JSON mode for a model, retry without tool parameter
          const retryNoTool = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: systemPrompt }] }],
                generationConfig: {
                  responseMimeType: "application/json",
                },
              }),
            }
          );
          if (retryNoTool.ok) {
            const data = await retryNoTool.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              postData = parseAiJson(text, topicPrompt);
              break;
            }
          }
        }
      } catch (e) {
        console.warn(`Gemini API call failed for model ${modelName}:`, e.message);
      }
    }
  }

  // Level 2: Direct Google Cloud Vertex AI REST API
  if (!postData && apiKey && vertexProject) {
    const vertexModels = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-2.0-flash"];
    for (const vModel of vertexModels) {
      try {
        const vertexUrl = `https://${vertexLocation}-aiplatform.googleapis.com/v1/projects/${vertexProject}/locations/${vertexLocation}/publishers/google/models/${vModel}:generateContent?key=${apiKey}`;
        const response = await fetch(vertexUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: systemPrompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
            },
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            postData = parseAiJson(text, topicPrompt);
            break;
          }
        } else {
          const errText = await response.text();
          console.warn(`Vertex AI REST API model ${vModel} returned status ${response.status}:`, errText);
        }
      } catch (vertexErr) {
        console.warn("Vertex AI REST endpoint call failed:", vertexErr.message);
      }
    }
  }

  // Level 3: SDK Vertex AI Fallback Client
  if (!postData) {
    try {
      const vertexAi = getVertexClient();
      if (vertexAi) {
        const vertexResponse = await vertexAi.models.generateContent({
          model: "gemini-2.0-flash",
          contents: [{ text: systemPrompt }],
          config: {
            responseMimeType: "application/json",
          },
        });

        if (vertexResponse && vertexResponse.text) {
          postData = parseAiJson(vertexResponse.text, topicPrompt);
        }
      }
    } catch (sdkErr) {
      console.warn("Vertex AI SDK fallback client failed:", sdkErr.message);
    }
  }

  // Level 4: Smart Fallback Generator if Gemini API & Vertex AI encounter local quota limits
  if (!postData) {
    postData = generateFallbackBlogPost(topicPrompt, userLanguage);
  }

  // Inject Content-Aware 16:9 AI Images & Upload to Supabase Storage Bucket ('blog-images')
  if (postData) {
    const coverPrompt = postData.coverImagePrompt || topicPrompt;
    const tempCoverUrl = generateDynamicAiImageUrl(coverPrompt, 1200, 675);
    
    // Upload cover image to Supabase Storage
    postData.coverImage = await uploadImageToSupabaseStorage(
      tempCoverUrl,
      `cover-${postData.slug}-${Date.now()}.jpg`
    );

    // Inject in-article dynamic images between sections & upload to Supabase Storage
    if (postData.inArticleImagePrompts && Array.isArray(postData.inArticleImagePrompts)) {
      for (let idx = 0; idx < postData.inArticleImagePrompts.length; idx++) {
        const imgPrompt = postData.inArticleImagePrompts[idx];
        const tempImgUrl = generateDynamicAiImageUrl(imgPrompt, 1200, 675);
        const permImgUrl = await uploadImageToSupabaseStorage(
          tempImgUrl,
          `section-${postData.slug}-${idx + 1}-${Date.now()}.jpg`
        );
        const imgHtml = `<img src="${permImgUrl}" alt="${postData.title} section ${idx + 1}" className="w-full h-auto rounded-2xl my-8 object-cover object-center" />`;
        if (postData.content.includes("</h2>")) {
          postData.content = postData.content.replace("</h2>", `</h2>${imgHtml}`);
        }
      }
    }
  }

  // 100% Real YouTube Video Search via YouTube Data API v3
  if (postData && postData.youtubeSearchQuery) {
    try {
      const realVideo = await searchYouTubeVideo(postData.youtubeSearchQuery);
      if (realVideo && realVideo.embedUrl) {
        const iframeHtml = `<iframe src="${realVideo.embedUrl}" title="${realVideo.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        if (postData.content.includes("</h2>")) {
          postData.content = postData.content.replace("</h2>", `</h2>${iframeHtml}`);
        } else {
          postData.content += iframeHtml;
        }
      }
    } catch (ytErr) {
      console.warn("YouTube search fallback handled:", ytErr.message);
    }
  }

  return postData;
}

function generateFallbackBlogPost(topicPrompt, userLanguage) {
  console.warn("Using smart fallback template generator due to Gemini API rate limit or permission constraint.");
  const slug = topicPrompt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  const coverImage = generateDynamicAiImageUrl(topicPrompt, 1200, 675);
  const sectionImage = generateDynamicAiImageUrl(`${topicPrompt} strategy dashboard`, 1200, 675);

  return {
    title: topicPrompt,
    slug: slug || `post-${Date.now()}`,
    excerpt: `Discover essential strategies and expert tips about ${topicPrompt} to boost your Shopify store's growth and conversion rates.`,
    category: "Shopify Growth",
    readTime: "6 min read",
    coverImage: coverImage,
    youtubeSearchQuery: topicPrompt,
    directAnswer: `Mastering ${topicPrompt} is one of the most effective ways for Shopify merchants to build trust, reduce cart abandonment, and increase revenue. By optimizing customer reviews and social proof workflows, stores can achieve up to a 200% increase in conversions.`,
    keyTakeaways: [
      "Social proof and 5-star reviews build instant buyer trust on Shopify.",
      "Automating review requests increases photo and video submission rates by 400%.",
      "Leveraging AI-powered review summaries helps lower bounce rates and boost sales.",
    ],
    content: `
      <p class="lead">In the fast-evolving world of eCommerce, mastering <strong>${topicPrompt}</strong> is essential for standing out from competitors and turning casual store visitors into loyal 5-star buyers.</p>
      
      <h2>Why ${topicPrompt} Matters for Shopify Merchants</h2>
      <p>Building trust is the single most critical factor in online retail. When shoppers arrive at your product page, they seek instant reassurance before clicking "Add to Cart".</p>
      
      <div class="pro-tip-box">
        💡 <strong>Pro Tip:</strong> Displaying authentic photo and video reviews directly on product pages increases checkout conversion rates by over 160%.
      </div>

      <h2>3 Key Steps to Master ${topicPrompt}</h2>
      <p>Here is a step-by-step framework top Shopify merchants use to optimize their social proof and review collection pipeline:</p>

      <ul>
        <li><strong>Step 1: Automate Request Delivery</strong> — Send post-purchase review request emails or SMS at the exact moment customers unpack their orders.</li>
        <li><strong>Step 2: Offer Photo & Video Incentives</strong> — Give discounts or loyalty points to buyers who upload high-resolution product photos or video unboxings.</li>
        <li><strong>Step 3: Feature AI Review Summaries</strong> — Use AI tools like Trustie to surface key sentiment summaries right at the top of your product pages.</li>
      </ul>

      <img src="${sectionImage}" alt="${topicPrompt} analytics dashboard" />

      <blockquote class="editorial-quote">
        "Merchants who feature real customer photos and video testimonials experience up to double the conversion rate compared to text-only stores."
      </blockquote>

      <h2>Conclusion & Next Steps</h2>
      <p>Implementing these strategies for <strong>${topicPrompt}</strong> will give your Shopify store a competitive edge, boost customer trust, and drive sustainable growth.</p>
    `,
    faqs: [
      {
        question: `How does ${topicPrompt} help increase Shopify sales?`,
        answer: "It builds instant social proof and buyer confidence, reducing cart abandonment and encouraging new visitors to buy.",
      },
      {
        question: "Can I automate this process using Trustie Reviews?",
        answer: "Yes! Trustie Reviews automates review collection, photo imports, and AI summaries with zero coding required.",
      },
    ],
  };
}

function parseAiJson(rawText, topicPrompt) {
  let cleanText = rawText.trim();
  if (cleanText.startsWith("```json")) {
    cleanText = cleanText.substring(7);
  } else if (cleanText.startsWith("```")) {
    cleanText = cleanText.substring(3);
  }
  if (cleanText.endsWith("```")) {
    cleanText = cleanText.substring(0, cleanText.length - 3);
  }
  cleanText = cleanText.trim();

  const data = JSON.parse(cleanText);
  return {
    title: data.title || topicPrompt || "New AI Generated Post",
    slug: data.slug || `post-${Date.now()}`,
    excerpt: data.excerpt || "",
    category: data.category || "Shopify Growth",
    readTime: data.readTime || "5 min read",
    coverImagePrompt: data.coverImagePrompt || topicPrompt,
    inArticleImagePrompts: data.inArticleImagePrompts || [],
    youtubeSearchQuery: data.youtubeSearchQuery || topicPrompt || "",
    directAnswer: data.directAnswer || "",
    keyTakeaways: data.keyTakeaways || [],
    content: data.content || "<p>Content generated by AI.</p>",
    faqs: data.faqs || [],
  };
}
