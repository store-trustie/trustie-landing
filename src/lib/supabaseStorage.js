import { supabase } from "@/lib/supabase";

/**
 * Uploads a remote image URL or Buffer to Supabase Storage bucket ('blog-images')
 * Returns the permanent public CDN URL from Supabase Storage.
 */
export async function uploadImageToSupabaseStorage(imageUrl, fileName) {
  if (!supabase || !imageUrl) return imageUrl;

  try {
    // Download the image binary from the source URL
    const response = await fetch(imageUrl);
    if (!response.ok) return imageUrl;

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const cleanFileName = fileName || `blog-${Date.now()}-${Math.floor(Math.random() * 1000)}.jpg`;

    // Upload to Supabase 'blog-images' bucket
    const { data, error } = await supabase.storage
      .from("blog-images")
      .upload(cleanFileName, buffer, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (error) {
      console.warn("Supabase Storage upload warning:", error.message);
      // Return original URL if bucket hasn't been created yet
      return imageUrl;
    }

    // Get Public URL
    const { data: publicData } = supabase.storage
      .from("blog-images")
      .getPublicUrl(cleanFileName);

    return publicData?.publicUrl || imageUrl;
  } catch (e) {
    console.warn("Failed to upload image to Supabase Storage:", e.message);
    return imageUrl;
  }
}
