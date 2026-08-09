export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://trustie.store";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/admin", "/api/"],
      },
      {
        userAgent: ["GPTBot", "Google-Extended", "PerplexityBot", "ClaudeBot", "CCBot"],
        allow: "/",
        disallow: ["/admin/", "/admin", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
