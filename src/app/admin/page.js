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
  Loader2,
} from "lucide-react";

export default function AdminDashboardPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Secure client-side auth check
    const cookies = document.cookie;
    if (!cookies.includes("trustie_admin_token=authenticated")) {
      router.replace("/admin/login");
      return;
    }
    setIsAuthorized(true);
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

  const handleDelete = async (slug, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await deleteBlogPost(slug);
        setPosts((prev) => prev.filter((p) => p.slug !== slug));
        setActionMessage(`Deleted post "${title}" successfully.`);
        setTimeout(() => setActionMessage(null), 4000);
      } catch (e) {
        alert("Failed to delete post: " + e.message);
      }
    }
  };

  const handleTogglePublish = async (post) => {
    const newStatus = !post.published;
    try {
      const updatedPost = { ...post, published: newStatus };
      await saveBlogPost(updatedPost);
      setPosts((prev) =>
        prev.map((p) => (p.slug === post.slug ? updatedPost : p))
      );
      setActionMessage(
        `Post "${post.title}" is now ${newStatus ? "Published" : "Draft"}.`
      );
      setTimeout(() => setActionMessage(null), 4000);
    } catch (e) {
      alert("Failed to update status: " + e.message);
    }
  };

  const handleLogout = () => {
    document.cookie =
      "trustie_admin_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.replace("/admin/login");
  };

  // Strictly block rendering of ANY admin UI until authenticated
  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex items-center gap-3 text-slate-300 font-mono text-sm bg-slate-800/80 px-6 py-4 rounded-2xl border border-slate-700/60 shadow-xl">
          <Loader2 className="w-5 h-5 animate-spin text-[#0089FF]" />
          <span>Verifying Admin Authorization...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/80 border border-slate-700/60 p-6 rounded-3xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0089FF]/10 text-[#0089FF] flex items-center justify-center font-bold text-xl">
              T
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                Admin Control Center
                <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono font-medium px-2.5 py-0.5 rounded-full">
                  Secured
                </span>
              </h1>
              <p className="text-sm text-slate-400">
                Manage your blog posts, AI content generator & subscribers
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/subscribers"
              className="px-4 py-2.5 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-white text-sm font-semibold transition-colors flex items-center gap-2 border border-slate-600/50"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              <span>Subscribers</span>
            </Link>

            <button
              onClick={() => setIsAiModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0089FF] to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-semibold transition-all shadow-lg hover:shadow-blue-500/25 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate with AI</span>
            </button>

            <Link
              href="/admin/editor/new"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>New Post</span>
            </Link>

            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-slate-700/80 transition-colors border border-slate-700"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {actionMessage && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center gap-2 animate-fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-800/40 border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Total Posts</p>
              <p className="text-xl font-bold text-white">{posts.length}</p>
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Published</p>
              <p className="text-xl font-bold text-white">
                {posts.filter((p) => p.published).length}
              </p>
            </div>
          </div>

          <div className="bg-slate-800/40 border border-slate-800 p-5 rounded-2xl flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-medium">Drafts</p>
              <p className="text-xl font-bold text-white">
                {posts.filter((p) => !p.published).length}
              </p>
            </div>
          </div>
        </div>

        {/* Posts Table */}
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl overflow-hidden backdrop-blur-xl">
          <div className="px-6 py-5 border-b border-slate-700/60 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Blog Articles</h2>
            <button
              onClick={loadPosts}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 font-mono text-sm">
              Loading articles...
            </div>
          ) : posts.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              No blog posts found. Click "Generate with AI" or "New Post" to add one!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900/50 text-xs uppercase text-slate-400 tracking-wider font-mono border-b border-slate-700/60">
                  <tr>
                    <th className="py-4 px-6">Title</th>
                    <th className="py-4 px-6">Category</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {posts.map((post) => (
                    <tr key={post.id || post.slug} className="hover:bg-slate-700/30 transition-colors">
                      <td className="py-4 px-6 font-semibold text-white max-w-md">
                        <div className="line-clamp-1">{post.title}</div>
                        <div className="text-xs text-slate-400 font-mono font-normal line-clamp-1 mt-0.5">
                          /blog/{post.slug}
                        </div>
                      </td>

                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className="text-xs bg-slate-700 text-slate-200 px-2.5 py-1 rounded-lg">
                          {post.category || "Shopify Growth"}
                        </span>
                      </td>

                      <td className="py-4 px-6 whitespace-nowrap">
                        <button
                          onClick={() => handleTogglePublish(post)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${
                            post.published
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          }`}
                        >
                          {post.published ? "Published" : "Draft"}
                        </button>
                      </td>

                      <td className="py-4 px-6 whitespace-nowrap text-xs text-slate-400 font-mono">
                        {post.date || post.createdAt || "Recent"}
                      </td>

                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                            title="View Public Post"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>

                          <Link
                            href={`/admin/editor/${post.slug}`}
                            className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-[#0089FF] transition-colors"
                            title="Edit Post"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => handleDelete(post.slug, post.title)}
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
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
          )}
        </div>
      </div>

      {/* AI Generator Modal */}
      <AiGeneratorModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onGenerated={async (generatedPost) => {
          try {
            await saveBlogPost(generatedPost);
            await loadPosts();
            setActionMessage(`AI Post "${generatedPost.title}" generated & saved!`);
            setTimeout(() => setActionMessage(null), 5000);
          } catch (e) {
            alert("Error saving generated post: " + e.message);
          }
        }}
      />
    </div>
  );
}
