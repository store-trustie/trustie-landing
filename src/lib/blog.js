import { blogPosts as staticBlogPosts } from "@/data/blogPosts";
import { supabase } from "@/lib/supabase";

function isUUID(str) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

/**
 * Fetch all published blog posts (from Supabase or static fallback)
 */
export async function getAllBlogPosts() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map(formatPost);
      }
    } catch (e) {
      console.warn("Supabase fetch error, falling back to static dataset:", e);
    }
  }

  return staticBlogPosts;
}

/**
 * Fetch all posts for admin dashboard (including drafts)
 */
export async function getAllPostsForAdmin() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        return data.map(formatPost);
      }
    } catch (e) {
      console.warn("Supabase admin fetch error:", e);
    }
  }

  return staticBlogPosts;
}

/**
 * Get a single blog post by slug OR id safely without PostgreSQL UUID syntax errors
 */
export async function getBlogPostBySlug(idOrSlug) {
  if (!idOrSlug) return null;

  if (supabase) {
    try {
      let query = supabase.from("posts").select("*");
      if (isUUID(idOrSlug)) {
        query = query.eq("id", idOrSlug);
      } else {
        query = query.eq("slug", idOrSlug);
      }

      const { data, error } = await query.maybeSingle();

      if (!error && data) {
        return formatPost(data);
      } else if (error) {
        console.warn(`Supabase fetch warning for ${idOrSlug}:`, error.message);
      }
    } catch (e) {
      console.warn(`Supabase fetch error for ${idOrSlug}:`, e);
    }
  }

  return (
    staticBlogPosts.find((p) => p.slug === idOrSlug || p.id === idOrSlug) || null
  );
}

/**
 * Upsert/Save a blog post to Supabase
 */
export async function saveBlogPost(postData) {
  if (!supabase) {
    throw new Error(
      "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY) must be configured to save posts."
    );
  }

  const payload = {
    title: postData.title,
    slug: postData.slug,
    excerpt: postData.excerpt,
    content: postData.content,
    cover_image: postData.coverImage || postData.cover_image || "",
    direct_answer: postData.directAnswer || postData.direct_answer || "",
    category: postData.category || "Shopify Growth",
    read_time: postData.readTime || postData.read_time || "5 min read",
    author_name: postData.authorName || postData.author?.name || "Trustie Team",
    author_role: postData.authorRole || postData.author?.role || "E-Commerce Expert",
    key_takeaways: postData.keyTakeaways || postData.key_takeaways || [],
    faqs: postData.faqs || [],
    published: postData.published !== undefined ? postData.published : true,
    updated_at: new Date().toISOString(),
  };

  if (postData.id && isUUID(postData.id)) {
    payload.id = postData.id;
  }

  let { data, error } = await supabase
    .from("posts")
    .upsert(payload, { onConflict: "slug" })
    .select()
    .single();

  if (error) {
    // Fallback if schema cache is missing optional columns like cover_image
    if (
      error.message?.includes("Could not find the") ||
      error.message?.includes("column") ||
      error.code === "PGRST204"
    ) {
      console.warn("Retrying save with core schema fields due to Supabase cache error:", error.message);
      const safePayload = {
        title: postData.title,
        slug: postData.slug,
        excerpt: postData.excerpt,
        content: postData.content,
        category: postData.category || "Shopify Growth",
        published: postData.published !== undefined ? postData.published : true,
        updated_at: new Date().toISOString(),
      };
      if (payload.id) safePayload.id = payload.id;

      const retryRes = await supabase
        .from("posts")
        .upsert(safePayload, { onConflict: "slug" })
        .select()
        .single();

      if (!retryRes.error && retryRes.data) {
        return formatPost(retryRes.data);
      }
    }

    throw new Error(error.message);
  }

  return formatPost(data);
}

/**
 * Delete a post from Supabase by ID or Slug
 */
export async function deleteBlogPost(idOrSlug) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const field = isUUID(idOrSlug) ? "id" : "slug";
  const { error } = await supabase.from("posts").delete().eq(field, idOrSlug);
  if (error) {
    throw new Error(error.message);
  }

  return true;
}

/**
 * Helper to normalize DB format to app component format
 */
function formatPost(item) {
  return {
    id: item.id || item.slug,
    title: item.title,
    slug: item.slug,
    excerpt: item.excerpt,
    content: item.content,
    coverImage: item.cover_image || item.coverImage || "",
    directAnswer: item.direct_answer || item.directAnswer || "",
    category: item.category || "Shopify Growth",
    date: item.created_at
      ? new Date(item.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : item.date || "Just now",
    readTime: item.read_time || item.readTime || "5 min read",
    published: item.published !== undefined ? item.published : true,
    author: {
      name: item.author_name || item.author?.name || "Trustie Team",
      role: item.author_role || item.author?.role || "E-Commerce Expert",
    },
    keyTakeaways: item.key_takeaways || item.keyTakeaways || [],
    faqs: item.faqs || [],
  };
}
