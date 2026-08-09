import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Container from "@/components/ui/Container";
import JsonLdArticle from "@/components/blog/JsonLdArticle";
import ReadingProgressBar from "@/components/blog/ReadingProgressBar";
import NewsletterForm from "@/components/blog/NewsletterForm";
import BlogCard from "@/components/blog/BlogCard";
import { getBlogPostBySlug, getAllBlogPosts } from "@/lib/blog";
import { ArrowLeft, ArrowRight } from "lucide-react";

export const dynamicParams = true;
export const revalidate = 0;

export async function generateStaticParams() {
  const posts = await getAllBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const post = await getBlogPostBySlug(resolvedParams.slug);

  if (!post) {
    return {
      title: "Article Not Found | Trustie Blog",
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://trustie.store";

  return {
    title: `${post.title} | Trustie Blog`,
    description: post.excerpt,
    keywords: [
      post.category,
      "Shopify product reviews",
      "eCommerce growth",
      "Trustie reviews",
      post.slug.replaceAll("-", " "),
    ],
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: `${siteUrl}/blog/${post.slug}`,
      siteName: "Trustie Reviews Blog",
      type: "article",
      authors: [post.author?.name || "Trustie Team"],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const resolvedParams = await params;
  const post = await getBlogPostBySlug(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const allPosts = await getAllBlogPosts();
  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const defaultImages = [
    "https://images.unsplash.com/photo-1556742049-0a67daf64f42?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
  ];

  const coverSrc =
    post.coverImage && post.coverImage.startsWith("http")
      ? post.coverImage
      : defaultImages[Math.abs(post.slug?.length || 0) % defaultImages.length];

  // Extract <p class="lead"> from post.content to place it BEFORE cover photo under H1 Title
  let leadHtml = "";
  let bodyContent = post.content || "";

  const leadMatch = bodyContent.match(/<p class="lead">(.*?)<\/p>/s);
  if (leadMatch) {
    leadHtml = leadMatch[1];
    bodyContent = bodyContent.replace(leadMatch[0], "").trim();
  } else if (post.excerpt) {
    leadHtml = post.excerpt;
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#FDFDFD] bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] text-[#0F172A]">
      {/* Top Reading Progress Line */}
      <ReadingProgressBar />

      {/* Article Schema for Google AI Overviews & SEO */}
      <JsonLdArticle post={post} />

      {/* Top Header Wrapper with Balanced Vertical Spacing & Offset */}
      <div className="w-full pt-4 sm:pt-6 md:pt-8 pb-4 sm:pb-6 mb-8 sm:mb-10 md:mb-12">
        <Header />
      </div>

      <main className="flex-1 w-full">
        <Container>
          {/* Back to Blog Breadcrumb */}
          <div className="mb-6">
            <a
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#0089FF] transition-colors bg-white px-4 py-2 rounded-xl border border-slate-200/80 shadow-2xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#0089FF]" />
              <span>Back to Blog Articles</span>
            </a>
          </div>

          {/* Main Outer Container - Pure White */}
          <div className="bg-white border border-slate-200/80 rounded-[32px] p-5 sm:p-8 md:p-10 lg:p-12 shadow-2xs mb-16">
            {/* Header Section */}
            <header className="max-w-5xl mx-auto mb-8">
              <div className="mb-3">
                <span className="inline-block bg-slate-100 text-[#0089FF] text-xs font-semibold px-3 py-1 rounded-full">
                  {post.category || "Shopify Growth"}
                </span>
              </div>

              <div className="text-slate-500 text-xs sm:text-sm font-normal mb-4">
                {post.date}
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl font-semibold text-[#0F172A] tracking-tight leading-tight mb-4">
                {post.title}
              </h1>

              {/* 1. p.lead Paragraph (Placed IMMEDIATELY under H1 Title, BEFORE Cover Photo) */}
              {leadHtml && (
                <p
                  className="text-[#475569] text-base sm:text-lg leading-relaxed font-normal mb-8"
                  dangerouslySetInnerHTML={{ __html: leadHtml }}
                />
              )}

              {/* 2. Wide Featured Cover Image */}
              <div className="w-full h-[260px] sm:h-[360px] md:h-[400px] rounded-[24px] overflow-hidden bg-slate-100 shadow-2xs border border-slate-200/60 mb-8">
                <img
                  src={coverSrc}
                  alt={post.title}
                  className="w-full h-full object-cover object-center"
                />
              </div>

              {/* 3. AI Özet / GEO Direct Answer (Placed AFTER Cover Photo) */}
              {post.directAnswer && (
                <div className="py-2">
                  <p className="text-[#334155] text-base sm:text-lg leading-relaxed font-normal italic">
                    “{post.directAnswer}”
                  </p>
                </div>
              )}
            </header>

            {/* Article Content Container */}
            <article className="max-w-5xl mx-auto">
              <div
                className="article-body"
                dangerouslySetInnerHTML={{ __html: bodyContent }}
              />
            </article>
          </div>

          {/* "Read Our Next Article" Slider / Section */}
          {relatedPosts.length > 0 && (
            <div className="mb-16">
              <div className="flex items-center justify-between gap-4 mb-8">
                <h3 className="text-2xl font-semibold text-[#0F172A] tracking-tight">
                  Read Our Next Article
                </h3>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="w-9 h-9 rounded-full bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 transition-colors shadow-2xs"
                    title="Previous Article"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    className="w-9 h-9 rounded-full bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 transition-colors shadow-2xs"
                    title="Next Article"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPosts.map((relPost) => (
                  <BlogCard key={relPost.id || relPost.slug} post={relPost} />
                ))}
              </div>
            </div>
          )}

          {/* Newsletter Subscribe Banner */}
          <NewsletterForm />
        </Container>
      </main>

      <Footer />
    </div>
  );
}
