import { createClient } from "@supabase/supabase-js";

let adminStorageClient = null;

function getAdminStorageClient() {
  if (!adminStorageClient) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && serviceKey) {
      adminStorageClient = createClient(supabaseUrl, serviceKey);
    }
  }
  return adminStorageClient;
}

/**
 * Uploads a remote image URL or Buffer directly to Supabase Storage bucket ('blog-images')
 * Returns the permanent public CDN URL from Supabase Storage.
 */
export async function uploadImageToSupabaseStorage(imageInput, fileName) {
  const client = getAdminStorageClient();
  if (!client || !imageInput) {
    console.warn("Supabase storage client not initialized or missing imageInput");
    return typeof imageInput === "string" ? imageInput : "";
  }

  const cleanFileName = fileName || `blog-${Date.now()}-${Math.floor(Math.random() * 1000)}.jpg`;

  try {
    let buffer = null;

    if (Buffer.isBuffer(imageInput)) {
      buffer = imageInput;
      console.info(`[Supabase Storage] Uploading ${buffer.length} raw image bytes to bucket 'blog-images' as '${cleanFileName}'...`);
    } else if (typeof imageInput === "string") {
      console.info(`[Supabase Storage] Downloading AI image from source: ${imageInput.substring(0, 90)}...`);
      
      // Download image with generous 45-second timeout
      const response = await fetch(imageInput, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) {
        console.warn(`[Supabase Storage] Image download failed. Status: ${response.status}`);
        return imageInput;
      }

      const arrayBuffer = await response.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
    }

    if (!buffer || buffer.length === 0) {
      console.warn("[Supabase Storage] Empty buffer received, skipping upload.");
      return typeof imageInput === "string" ? imageInput : "";
    }

    // Upload using Service Role Key (or Anon Key)
    const { data, error } = await client.storage
      .from("blog-images")
      .upload(cleanFileName, buffer, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (error) {
      console.error("[Supabase Storage] Upload error:", error.message);
      return typeof imageInput === "string" ? imageInput : "";
    }

    const { data: publicData } = client.storage
      .from("blog-images")
      .getPublicUrl(cleanFileName);

    const publicUrl = publicData?.publicUrl || (typeof imageInput === "string" ? imageInput : "");
    console.info(`[Supabase Storage] Upload successful! Public URL: ${publicUrl}`);
    return publicUrl;
  } catch (e) {
    console.error("[Supabase Storage] Exception during upload:", e.message);
    return typeof imageInput === "string" ? imageInput : "";
  }
}
