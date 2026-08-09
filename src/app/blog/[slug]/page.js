import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CtaBanner from "@/components/CtaBanner";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import BlogCard from "@/components/blog/BlogCard";
import JsonLdArticle from "@/components/blog/JsonLdArticle";
import { blogPosts, getBlogPostBySlug, getRelatedPosts } from "@/data/blogPosts";
import { ArrowLeft, Calendar, Clock, Share2, Sparkles, User } from "lucide-react";

export async function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const post = getBlogPostBySlug(resolvedParams.slug);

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
      publishedTime: post.publishedAtIso,
      authors: [post.author.name],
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
  const post = getBlogPostBySlug(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedPosts(post.slug, 3);

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-[#0F172A] p-2 sm:p-4 md:p-6 lg:p-8">
      {/* Article Schema for Google AI Overviews & SEO */}
      <JsonLdArticle post={post} />

      {/* Top Navigation Wrapper */}
      <div className="hero-wrapper w-full relative overflow-hidden pb-6 pt-2">
        <Header />
      </div>

      <main className="flex-1 w-full mt-6">
        <Container className="py-6 sm:py-10">
          {/* Back to Blog Breadcrumb */}
          <div className="mb-8">
            <a
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0089FF] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Blog</span>
            </a>
          </div>

          {/* Article Header Header Section */}
          <header className="max-w-4xl mx-auto mb-10 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3 mb-4">
              <Badge variant="primary">{post.category}</Badge>
              <span className="text-xs text-slate-500 font-medium">{post.readTime}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#0F172A] tracking-tight leading-tight mb-6">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-200/80 text-sm text-slate-600">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0089FF]/10 text-[#0089FF] font-bold flex items-center justify-center border border-[#0089FF]/20">
                  {post.author.name[0]}
                </div>
                <div>
                  <div className="font-semibold text-[#0F172A]">{post.author.name}</div>
                  <div className="text-xs text-slate-500">{post.author.role}</div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {post.publishedAt}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {post.readTime}
                </span>
              </div>
            </div>
          </header>

          {/* Direct Answer / Key Takeaways Box (GEO AI Overview Optimization) */}
          {post.directAnswer && (
            <div className="max-w-4xl mx-auto mb-10 bg-gradient-to-r from-blue-50 to-indigo-50/60 border border-[#0089FF]/30 rounded-2xl p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-2 text-[#0089FF] font-bold text-sm uppercase tracking-wider mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Quick Summary / Key Takeaway</span>
              </div>
              <p className="text-slate-800 text-base sm:text-lg leading-relaxed font-medium">
                {post.directAnswer}
              </p>
            </div>
          )}

          {/* Main Article Content Body */}
          <article className="max-w-4xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 md:p-12 shadow-xs mb-16">
            <div
              className="prose prose-slate prose-lg max-w-none 
                prose-headings:font-bold prose-headings:text-[#0F172A] prose-headings:tracking-tight 
                prose-h2:text-2xl prose-h2:sm:text-3xl prose-h2:mt-8 prose-h2:mb-4 
                prose-p:text-slate-600 prose-p:leading-relaxed prose-p:mb-5 
                prose-li:text-slate-600 prose-ul:my-4 prose-ol:my-4
                prose-a:text-[#0089FF] prose-a:no-underline hover:prose-a:underline font-normal"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>

          {/* Related Articles Section */}
          {relatedPosts.length > 0 && (
            <div className="max-w-7xl mx-auto mb-16">
              <h3 className="text-2xl font-bold text-[#0F172A] tracking-tight mb-6">
                Related Growth Articles
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPosts.map((relPost) => (
                  <BlogCard key={relPost.id} post={relPost} />
                ))}
              </div>
            </div>
          )}

          {/* Bottom CTA Banner */}
          <CtaBanner />
        </Container>
      </main>

      <Footer />
    </div>
  );
}
