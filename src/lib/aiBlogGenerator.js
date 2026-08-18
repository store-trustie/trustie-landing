import { GoogleGenAI } from "@google/genai";
import { searchYouTubeVideo } from "@/lib/youtubeSearch";
import { uploadImageToSupabaseStorage } from "@/lib/supabaseStorage";
import { searchRealGoogleWebImages } from "@/lib/googleImageSearch";

let vertexInstance = null;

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
 * Photorealistic Image Generator using Google Cloud Vertex AI Imagen 3
 * Exported so /api/admin/regenerate-image can invoke it on-demand for manual regeneration.
 */
export async function generateGoogleVertexAiImagenImage(promptText, slug, indexName, diagnosticLogs) {
  const cleanPrompt = `photorealistic 8k, modern ecommerce SaaS dashboard UI mockup, ${promptText}, clean minimalist aesthetic, professional studio lighting, highly detailed`;

  const imagenModels = [
    "imagen-3.0-generate-001",
    "imagen-3.0-fast-generate-001",
    "imagegeneration@006",
    "imagegeneration@005"
  ];

  const vertexAi = getVertexClient();

  if (vertexAi) {
    for (const modelName of imagenModels) {
      try {
        console.info(`[Google Cloud Vertex AI Imagen] Trying model '${modelName}' for prompt: "${cleanPrompt}"...`);
        const response = await vertexAi.models.generateImages({
          model: modelName,
          prompt: cleanPrompt,
          config: {
            numberOfImages: 1,
            outputMimeType: "image/jpeg",
            aspectRatio: "16:9",
          },
        });

        if (response && response.generatedImages && response.generatedImages.length > 0) {
          const base64Bytes = response.generatedImages[0].image.imageBytes;
          const buffer = Buffer.from(base64Bytes, "base64");
          const fileName = `${indexName}-${slug}-${Date.now()}.jpg`;
          
          const permanentUrl = await uploadImageToSupabaseStorage(buffer, fileName);
          if (diagnosticLogs) {
            diagnosticLogs.push(`✅ Uploaded to Supabase Storage via Google Cloud Vertex AI (${modelName})`);
          }
          return {
            url: permanentUrl,
            modelUsed: `Google Cloud Vertex AI (${modelName})`,
          };
        }
      } catch (imagenErr) {
        console.warn(`Vertex AI Imagen model '${modelName}' error:`, imagenErr.message);
      }
    }
  }

  return {
    url: "https://images.unsplash.com/photo-1556742049-0a67daf64f42?auto=format&fit=crop&w=1200&q=80",
    modelUsed: "Google Cloud Vertex AI Imagen (Fallback)",
  };
}

export async function generateAiBlogPost(topicPrompt, userLanguage = "English") {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
  const vertexProject = process.env.GOOGLE_CLOUD_PROJECT || "ai-review-generator-499512";
  const vertexLocation = process.env.GOOGLE_CLOUD_LOCATION || "us-central1";

  const apiDiagnosticLogs = [];

  // Structured System Prompt: Intro (Giriş), Body (Gelişme), Outro (Sonuç)
  const systemPrompt = `You are an elite eCommerce SaaS & Generative Engine Optimization (GEO) Content Specialist writing for Trustie Reviews (the premier AI-Powered Shopify product reviews & social proof app).

Write a comprehensive, highly indexed blog post on:
"${topicPrompt}"

Language Requirements:
- Write the ENTIRE article in ${userLanguage}.

---

### REQUIRED MARKDOWN STRUCTURE (GİRİŞ, GELİŞME, SONUÇ)

1. **PHASE 1: GOOGLE SEARCH INTENT DISCOVERY**
   Identify top 4-5 real Google search queries & "People Also Ask" questions. Place in "googleSearchQueriesDiscovered".

2. **PHASE 2: GİRİŞ (INTRO SECTION)**
   - High-converting opening paragraph inside \`<p class="lead">\`.
   - Concise 2-3 sentence high-authority answer specifically designed for Google AI Overviews in "directAnswer".

3. **PHASE 3: GELİŞME (BODY SECTION)**
   - 4-5 detailed \`<h2>\` section headings directly answering real Google search questions.
   - Use short scannable paragraphs (2-3 sentences max).
   - Use bold text (\`<strong>\`) for key metrics.
   - Include \`<div class="pro-tip-box">💡 <strong>Pro Tip:</strong> Actionable advice</div>\`
   - Include \`<div class="takeaway-box">🎯 <strong>Key Insight:</strong> Growth insight</div>\`
   - Include \`<blockquote class="editorial-quote">"Expert quote..."</blockquote>\`

4. **PHASE 4: SONUÇ (OUTRO SECTION)**
   - Strong summary section with actionable next steps for Shopify merchants.
   - Schema.org FAQ Section with 3-4 real Google "People Also Ask" questions and answers.

5. **PHASE 5: PHOTOREALISTIC SECTION-AWARE IMAGE PROMPTS (MAX 2 IMAGES)**
   Create EXALTLY 2 SPECIFIC visual prompts describing modern eCommerce SaaS UI dashboards, product review widgets, laptops, smartphones, or store owners.
   - "introImagePrompt": Specific visual prompt for Cover Hero Image (Giriş)
   - "bodyImagePrompt": Specific visual prompt for Body Section Image (Gelişme)

Return ONLY a raw JSON object matching this EXACT structure (no markdown backticks):
{
  "title": "String (Engaging, SEO-optimized title)",
  "slug": "String (url-friendly-slug-with-hyphens)",
  "excerpt": "String (Meta description, 140-160 characters)",
  "category": "String (e.g. Shopify Growth, Social Proof, Conversion Optimization)",
  "readTime": "String (e.g. 6 min read)",
  "googleSearchQueriesDiscovered": ["Query 1", "Query 2", "Query 3"],
  "directAnswer": "String (Direct Answer for Google AI Overviews)",
  "introText": "String (Giriş section HTML with p.lead tag)",
  "bodyText": "String (Gelişme section HTML with h2, h3, div.pro-tip-box, div.takeaway-box, blockquote tags)",
  "outroText": "String (Sonuç section HTML with h2 conclusion)",
  "introImagePrompt": "String (Specific UI/eCommerce prompt based on Giriş text)",
  "bodyImagePrompt": "String (Specific UI/eCommerce prompt based on Gelişme text)",
  "youtubeSearchQuery": "String (Specific query to search real YouTube video)",
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "faqs": [
    {
      "question": "String",
      "answer": "String"
    }
  ]
}`;

  let postData = null;
  let providerUsed = "Gemini 3.6 Flash (Free Tier)";

  // ==========================================
  // STAGE 1: Try Primary Gemini API (gemini-3.6-flash)
  // ==========================================
  if (apiKey) {
    try {
      apiDiagnosticLogs.push("⏳ [Stage 1] Connecting to Primary Gemini 3.6 Flash API...");
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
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

      if (response.ok) {
        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          postData = parseAiJson(text, topicPrompt);
          providerUsed = "Gemini 3.6 Flash (Free API Key)";
          apiDiagnosticLogs.push("✅ [Stage 1] Success! Article generated with Gemini 3.6 Flash.");
        }
      } else {
        const errText = await response.text();
        apiDiagnosticLogs.push(`⚠️ [Stage 1] Gemini 3.6 Flash returned status ${response.status}: ${errText.substring(0, 120)}`);
      }
    } catch (e) {
      apiDiagnosticLogs.push(`❌ [Stage 1] Gemini 3.6 Flash fetch error: ${e.message}`);
    }
  }

  // ==========================================
  // STAGE 2: Secondary Paid Fallback - Google Cloud Vertex AI SDK
  // ==========================================
  if (!postData) {
    try {
      apiDiagnosticLogs.push(`⏳ [Stage 2] Switch to Paid Google Cloud Vertex AI (Project: ${vertexProject})...`);
      
      const vertexAi = new GoogleGenAI({
        vertexai: true,
        project: vertexProject,
        location: vertexLocation,
      });

      const vModels = ["gemini-2.5-flash", "gemini-2.5-pro", "gemini-2.5-flash-lite"];
      for (const vModel of vModels) {
        try {
          const vertexResponse = await vertexAi.models.generateContent({
            model: vModel,
            contents: [{ text: systemPrompt }],
            config: {
              responseMimeType: "application/json",
            },
          });

          if (vertexResponse && vertexResponse.text) {
            postData = parseAiJson(vertexResponse.text, topicPrompt);
            providerUsed = `Google Cloud Vertex AI (${vModel}) [Paid Cloud]`;
            apiDiagnosticLogs.push(`✅ [Stage 2] Success! Generated via Paid Vertex AI (${vModel}).`);
            break;
          }
        } catch (vModelErr) {
          apiDiagnosticLogs.push(`⚠️ [Stage 2] Vertex AI model ${vModel} error: ${vModelErr.message}`);
        }
      }
    } catch (sdkErr) {
      apiDiagnosticLogs.push(`❌ [Stage 2] Vertex AI initialization error: ${sdkErr.message}`);
    }
  }

  // ==========================================
  // STAGE 3: Smart Fallback Template (Quota Protection)
  // ==========================================
  if (!postData) {
    postData = generateFallbackBlogPost(topicPrompt, userLanguage);
    providerUsed = "Smart Fallback Engine [Quota Protection]";
    apiDiagnosticLogs.push("ℹ️ Used Smart Fallback Template to prevent system downtime.");
  }

  // Combine Giriş, Gelişme, and Sonuç into cohesive HTML content
  const combinedContent = `
    ${postData.introText || `<p class="lead">In the fast-evolving world of eCommerce, mastering <strong>${topicPrompt}</strong> is essential for standing out from competitors.</p>`}
    ${postData.bodyText || `<h2>Why ${topicPrompt} Matters</h2><p>Building trust is the single most critical factor in online retail.</p>`}
    ${postData.outroText || `<h2>Conclusion</h2><p>Implementing these strategies for <strong>${topicPrompt}</strong> will give your Shopify store a competitive edge.</p>`}
  `.trim();

  postData.content = combinedContent;

  // ==========================================
  // 100% REAL GOOGLE / WEB SEARCH CANDIDATE IMAGES (ZERO POLLINATIONS AI)
  // ==========================================
  const candidateWebImages = await searchRealGoogleWebImages(topicPrompt);

  const imageDetails = {
    modelUsed: "Real Google / Web Image Search",
    coverPrompt: postData.introImagePrompt || `modern SaaS UI dashboard mockup for ${topicPrompt} on laptop display`,
    coverUrl: "",
    sectionImages: [],
    candidateWebImages: candidateWebImages,
  };

  postData.coverImage = "";
  postData.providerUsed = providerUsed;

  // ==========================================
  // REAL YOUTUBE VIDEO SEARCH (YouTube Data API v3)
  // ==========================================
  const youtubeDetails = {
    searchQuery: postData.youtubeSearchQuery || topicPrompt,
    status: "NOT_FOUND",
    videoTitle: "",
    embedUrl: "",
    message: "No YouTube video found for query.",
  };

  if (postData && postData.youtubeSearchQuery) {
    try {
      const realVideo = await searchYouTubeVideo(postData.youtubeSearchQuery);
      if (realVideo && realVideo.embedUrl) {
        youtubeDetails.status = "FOUND";
        youtubeDetails.videoTitle = realVideo.title || postData.youtubeSearchQuery;
        youtubeDetails.embedUrl = realVideo.embedUrl;
        youtubeDetails.message = `Successfully embedded YouTube video: "${realVideo.title}"`;

        const iframeHtml = `<iframe src="${realVideo.embedUrl}" title="${realVideo.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        if (postData.content.includes("</h2>")) {
          postData.content = postData.content.replace("</h2>", `</h2>${iframeHtml}`);
        } else {
          postData.content += iframeHtml;
        }
      } else {
        apiDiagnosticLogs.push(`⚠️ YouTube search completed, but no video matched query: "${postData.youtubeSearchQuery}"`);
      }
    } catch (ytErr) {
      apiDiagnosticLogs.push(`⚠️ YouTube API exception: ${ytErr.message}`);
    }
  }

  // Attach complete diagnostic metadata package
  postData.diagnostics = {
    providerUsed,
    apiLogs: apiDiagnosticLogs,
    googleSearchQueriesDiscovered: postData.googleSearchQueriesDiscovered || [
      `How to optimize ${topicPrompt} for Shopify`,
      `Best practices for ${topicPrompt}`,
      `Is ${topicPrompt} free for Shopify merchants?`,
    ],
    imageDetails,
    youtubeDetails,
  };

  return postData;
}

function generateFallbackBlogPost(topicPrompt, userLanguage) {
  console.warn("Using smart fallback template generator due to Gemini API rate limit or permission constraint.");
  const slug = topicPrompt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

  return {
    title: topicPrompt,
    slug: slug || `post-${Date.now()}`,
    excerpt: `Discover essential strategies and expert tips about ${topicPrompt} to boost your Shopify store's growth and conversion rates.`,
    category: "Shopify Growth",
    readTime: "6 min read",
    googleSearchQueriesDiscovered: [
      `How to set up ${topicPrompt} for free on Shopify`,
      `What is the best app for ${topicPrompt}?`,
      `Does ${topicPrompt} increase Shopify store conversions?`,
    ],
    introText: `<p class="lead">In the fast-evolving world of eCommerce, mastering <strong>${topicPrompt}</strong> is essential for standing out from competitors and turning casual store visitors into loyal 5-star buyers.</p>`,
    bodyText: `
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
    `,
    outroText: `
      <blockquote class="editorial-quote">
        "Merchants who feature real customer photos and video testimonials experience up to double the conversion rate compared to text-only stores."
      </blockquote>

      <h2>Conclusion & Next Steps</h2>
      <p>Implementing these strategies for <strong>${topicPrompt}</strong> will give your Shopify store a competitive edge, boost customer trust, and drive sustainable growth.</p>
    `,
    introImagePrompt: `modern SaaS UI dashboard mockup on laptop display for ${topicPrompt}`,
    bodyImagePrompt: `smartphone screen displaying customer photo reviews for ${topicPrompt}`,
    youtubeSearchQuery: topicPrompt,
    directAnswer: `Mastering ${topicPrompt} is one of the most effective ways for Shopify merchants to build trust, reduce cart abandonment, and increase revenue. By optimizing customer reviews and social proof workflows, stores can achieve up to a 200% increase in conversions.`,
    keyTakeaways: [
      "Social proof and 5-star reviews build instant buyer trust on Shopify.",
      "Automating review requests increases photo and video submission rates by 400%.",
      "Leveraging AI-powered review summaries helps lower bounce rates and boost sales.",
    ],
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
    googleSearchQueriesDiscovered: data.googleSearchQueriesDiscovered || [],
    introText: data.introText || "",
    bodyText: data.bodyText || "",
    outroText: data.outroText || "",
    introImagePrompt: data.introImagePrompt || `modern SaaS UI dashboard mockup for ${topicPrompt}`,
    bodyImagePrompt: data.bodyImagePrompt || `smartphone screen displaying customer photo reviews for ${topicPrompt}`,
    youtubeSearchQuery: data.youtubeSearchQuery || topicPrompt || "",
    directAnswer: data.directAnswer || "",
    keyTakeaways: data.keyTakeaways || [],
    content: data.content || "<p>Content generated by AI.</p>",
    faqs: data.faqs || [],
  };
}
