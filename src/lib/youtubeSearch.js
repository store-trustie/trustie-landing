/**
 * Search YouTube Data API v3 for a 100% real, relevant embeddable video matching the topic query
 */
export async function searchYouTubeVideo(query) {
  const apiKey = process.env.YOUTUBE_API_KEY || process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
      query + " shopify"
    )}&type=video&videoEmbeddable=true&maxResults=1&key=${apiKey}`;

    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`YouTube Data API returned status ${res.status}`);
      return null;
    }

    const data = await res.json();
    const item = data.items?.[0];
    if (item && item.id && item.id.videoId) {
      return {
        videoId: item.id.videoId,
        title: item.snippet?.title || "Relevant Video Guide",
        embedUrl: `https://www.youtube.com/embed/${item.id.videoId}`,
      };
    }
  } catch (e) {
    console.warn("YouTube Data API search exception:", e.message);
  }

  return null;
}
