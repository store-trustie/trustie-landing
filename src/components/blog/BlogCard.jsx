"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";

export default function BlogCard({ post }) {
  if (!post) return null;

  const defaultImages = [
    "https://images.unsplash.com/photo-1556742049-0a67daf64f42?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
  ];

  const defaultImage =
    defaultImages[Math.abs(post.slug?.length || 0) % defaultImages.length];

  const initialSrc =
    post.coverImage && post.coverImage.startsWith("http")
      ? post.coverImage
      : defaultImage;

  return (
    <article className="bg-white border border-slate-200/80 rounded-[28px] overflow-hidden flex flex-col justify-between transition-none">
      <div className="p-6 sm:p-7 pb-4">
        {/* Category Pill */}
        <div className="mb-3">
          <span className="inline-block bg-slate-100 text-[#0089FF] text-xs font-semibold px-3 py-1 rounded-full">
            {post.category || "Shopify Growth"}
          </span>
        </div>

        {/* Article Title */}
        <a href={`/blog/${post.slug}`} className="block">
          <h3 className="text-lg sm:text-xl font-semibold text-[#0F172A] tracking-tight leading-snug mb-2.5">
            {post.title}
          </h3>
        </a>

        {/* Excerpt */}
        <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-3">
          {post.excerpt}
        </p>

        {/* See More Underline Link */}
        <a
          href={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-[#0089FF] underline underline-offset-4 transition-colors"
        >
          <span>See more</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Bottom Cover Image - Completely Flush to Bottom, Left, and Right (Item 2 & 3) */}
      <div className="w-full h-48 sm:h-52 overflow-hidden bg-slate-100 mt-auto">
        <img
          src={initialSrc}
          alt={post.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = defaultImage;
          }}
          className="w-full h-full object-cover object-center"
        />
      </div>
    </article>
  );
}
