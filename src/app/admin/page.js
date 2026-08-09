"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAllPostsForAdmin, deleteBlogPost, saveBlogPost } from "@/lib/blog";
import AiGeneratorModal from "@/components/admin/AiGeneratorModal";
import {
  Sparkles,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  BookOpen,
  CheckCircle,
  FileText,
  LogOut,
  RefreshCw,
  Users,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Basic auth check
    const cookies = document.cookie;
    if (!cookies.includes("trustie_admin_token=authenticated")) {
      router.push("/admin/login");
      return;
    }
    loadPosts();
  }, [router]);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const data = await getAllPostsForAdmin();
      setPosts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this blog post?")) return;
    try {
      await deleteBlogPost(id);
      setActionMessage("Post deleted successfully.");
      loadPosts();
    } catch (e) {
      alert(`Delete error: ${e.message}`);
    }
  };

  const handleAiGenerated = async (aiPost) => {
    try {
      const saved = await saveBlogPost({
        ...aiPost,
        published: true,
      });
      setActionMessage(`AI Post "${saved.title}" created & published!`);
      loadPosts();
    } catch (e) {
      // If Supabase not connected, open in editor directly
      setActionMessage("AI generated article! You can review & save it.");
      sessionStorage.setItem("draft_post", JSON.stringify(aiPost));
      router.push("/admin/editor/new");
    }
  };

  const handleLogout = () => {
    document.cookie = "trustie_admin_token=; path=/; max-age=0";
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-slate-800">
      {/* Admin Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0089FF] text-white flex items-center justify-center font-bold text-lg shadow-sm">
              T
            </div>
            <div>
              <span className="font-bold text-slate-900 text-base">Trustie Admin</span>
              <span className="ml-2 text-xs bg-[#0089FF]/10 text-[#0089FF] px-2 py-0.5 rounded-full font-medium">
                Blog Manager
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/blog"
              target="_blank"
              className="text-xs font-semibold text-slate-600 hover:text-[#0089FF] transition-colors flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/60"
            >
              View Live Blog <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleLogout}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {actionMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              {actionMessage}
            </span>
            <button
              onClick={() => setActionMessage(null)}
              className="text-emerald-700 hover:text-emerald-900 text-xs font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Blog Articles
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Create, edit, or generate GEO-optimized SEO articles powered by Gemini AI.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/subscribers"
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-sm font-semibold transition-all flex items-center gap-2"
            >
              <Users className="w-4 h-4 text-[#0089FF]" />
              Leads
            </Link>
            <button
              onClick={() => setIsAiModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0089FF] to-indigo-600 text-white text-sm font-semibold hover:shadow-lg transition-all flex items-center gap-2 shadow-md hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4" />
              Generate with AI
            </button>
            <Link
              href="/admin/editor/new"
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-all flex items-center gap-2 shadow-md hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              New Post
            </Link>
          </div>
        </div>

        {/* Posts Table / Cards */}
        {loading ? (
          <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl">
            <RefreshCw className="w-6 h-6 text-[#0089FF] animate-spin mx-auto mb-3" />
            <p className="text-sm text-slate-500 font-medium">Loading articles...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No blog posts found</h3>
            <p className="text-sm text-slate-500 mb-6 max-w-sm mx-auto">
              Start by generating your first SEO article using AI or write one manually.
            </p>
            <button
              onClick={() => setIsAiModalOpen(true)}
              className="px-6 py-2.5 rounded-xl bg-[#0089FF] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Generate First Post
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-4 px-6">Title & Category</th>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {posts.map((post) => (
                    <tr key={post.id || post.slug} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-900 line-clamp-1">{post.title}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-[#0089FF] font-medium bg-[#0089FF]/10 px-2 py-0.5 rounded-md">
                            {post.category}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">/{post.slug}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-500 text-xs font-medium">
                        {post.date}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 ${
                            post.published !== false
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              post.published !== false ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {post.published !== false ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                            title="View Public Post"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/admin/editor/${post.id || post.slug}`}
                            className="p-2 text-slate-600 hover:text-[#0089FF] hover:bg-[#0089FF]/10 rounded-xl transition-colors"
                            title="Edit Post"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(post.id || post.slug)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                            title="Delete Post"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* AI Modal */}
      <AiGeneratorModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onGenerated={handleAiGenerated}
      />
    </div>
  );
}
