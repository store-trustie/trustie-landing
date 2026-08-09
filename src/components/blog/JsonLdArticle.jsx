export default function JsonLdArticle({ post }) {
  if (!post) return null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://trustie.store";

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.excerpt,
    "image": post.coverImage ? [`${siteUrl}${post.coverImage}`] : [`${siteUrl}/trustie-tiny-ps.svg`],
    "datePublished": post.publishedAtIso || "2026-08-09",
    "dateModified": post.updatedAtIso || "2026-08-09",
    "author": {
      "@type": "Person",
      "name": post.author?.name || "Trustie Editorial Team",
      "jobTitle": post.author?.role || "eCommerce Specialist",
    },
    "publisher": {
      "@type": "Organization",
      "name": "Trustie Reviews",
      "logo": {
        "@type": "ImageObject",
        "url": `${siteUrl}/default-logo.svg`,
      },
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${siteUrl}/blog/${post.slug}`,
    },
    "articleBody": post.directAnswer || post.excerpt,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
    />
  );
}
