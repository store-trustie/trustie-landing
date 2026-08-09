import React from "react";
import { ArrowRight, Calendar, Clock, User } from "lucide-react";
import Badge from "@/components/ui/Badge";

export default function BlogCard({ post, featured = false }) {
  if (!post) return null;

  if (featured) {
    return (
      <article className="group relative bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 md:p-10 shadow-sm hover:shadow-xl hover:border-[#0089FF]/40 transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden mb-12">
        <div className="lg:col-span-7 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="primary">{post.category}</Badge>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0089FF] bg-[#0089FF]/10 px-2.5 py-1 rounded-md">
                Featured Article
              </span>
            </div>
            
            <a href={`/blog/${post.slug}`} className="group-hover:text-[#0089FF] transition-colors">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] leading-tight tracking-tight mb-4">
                {post.title}
              </h2>
            </a>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6 line-clamp-3">
              {post.excerpt}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-4 text-xs sm:text-sm text-slate-500 font-medium">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {post.author.name}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {post.publishedAt}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {post.readTime}
              </span>
            </div>

            <a
              href={`/blog/${post.slug}`}
              className="inline-flex items-center gap-2 font-semibold text-sm text-[#0089FF] group-hover:translate-x-1 transition-transform"
            >
              <span>Read Article</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 relative h-64 lg:h-full min-h-[260px] rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center border border-slate-100 p-6">
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover rounded-xl shadow-md group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-[#0089FF]/10 text-[#0089FF] rounded-2xl flex items-center justify-center mx-auto mb-3 font-bold text-2xl">
                T
              </div>
              <span className="text-sm font-semibold text-slate-700">Trustie Blog Guide</span>
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-[#0089FF]/30 transition-all duration-300 flex flex-col justify-between">
      <div>
        <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-br from-slate-50 to-blue-50/50 mb-5 border border-slate-100 flex items-center justify-center">
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-12 h-12 bg-[#0089FF]/10 text-[#0089FF] rounded-xl flex items-center justify-center font-bold text-xl">
              T
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant="primary" className="shadow-xs bg-white/90 backdrop-blur-xs">
              {post.category}
            </Badge>
          </div>
        </div>

        <a href={`/blog/${post.slug}`} className="group-hover:text-[#0089FF] transition-colors">
          <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] leading-snug tracking-tight mb-2.5 line-clamp-2">
            {post.title}
          </h3>
        </a>

        <p className="text-slate-600 text-sm leading-relaxed mb-4 line-clamp-3">
          {post.excerpt}
        </p>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium mt-auto">
        <span className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {post.publishedAt}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {post.readTime}
        </span>
      </div>
    </article>
  );
}
