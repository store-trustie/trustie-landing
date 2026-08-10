"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getBlogPostBySlug, saveBlogPost } from "@/lib/blog";
import BlogEditor from "@/components/admin/BlogEditor";
import {
  ArrowLeft,
  Save,
  CheckCircle,
  Sparkles,
  AlertCircle,
  HelpCircle,
  Plus,
  Trash2,
  Image as ImageIcon,
  User,
  ListOrdered,
  Eye,
  Loader2,
} from "lucide-react";

export default function AdminEditorPage({ params }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const isNew = id === "new";

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("Shopify Growth");
  const [readTime, setReadTime] = useState("5 min read");
  const [coverImage, setCoverImage] = useState("");
  const [authorName, setAuthorName] = useState("Trustie Team");
  const [authorRole, setAuthorRole] = useState("E-Commerce Expert");
  const [directAnswer, setDirectAnswer] = useState("");
  const [keyTakeaways, setKeyTakeaways] = useState([]);
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(true);
  const [faqs, setFaqs] = useState([]);

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Auth check
    const cookies = document.cookie;
    if (!cookies.includes("trustie_admin_token=authenticated")) {
      router.replace("/admin/login");
      return;
    }
    setIsAuthorized(true);

    if (isNew) {
      // Check if draft in session storage from AI generator
      const draftStr = sessionStorage.getItem("draft_post");
      if (draftStr) {
        try {
          const draft = JSON.parse(draftStr);
          setTitle(draft.title || "");
          setSlug(draft.slug || "");
          setExcerpt(draft.excerpt || "");
          setCategory(draft.category || "Shopify Growth");
          setReadTime(draft.readTime || "5 min read");
          setCoverImage(draft.coverImage || "");
          setAuthorName(draft.author?.name || "Trustie Team");
          setAuthorRole(draft.author?.role || "E-Commerce Expert");
          setDirectAnswer(draft.directAnswer || "");
          setKeyTakeaways(draft.keyTakeaways || []);
          setContent(draft.content || "");
          setFaqs(draft.faqs || []);
          sessionStorage.removeItem("draft_post");
        } catch (e) {}
      }
    } else {
      loadPost();
    }
  }, [id, isNew, router]);

  const loadPost = async () => {
    setLoading(true);
    try {
      const post = await getBlogPostBySlug(id);
      if (post) {
        setTitle(post.title || "");
        setSlug(post.slug || "");
        setExcerpt(post.excerpt || "");
        setCategory(post.category || "Shopify Growth");
        setReadTime(post.readTime || "5 min read");
        setCoverImage(post.coverImage || "");
        setAuthorName(post.author?.name || "Trustie Team");
        setAuthorRole(post.author?.role || "E-Commerce Expert");
        setDirectAnswer(post.directAnswer || "");
        setKeyTakeaways(post.keyTakeaways || []);
        setContent(post.content || "");
        setPublished(post.published !== false);
        setFaqs(post.faqs || []);
      }
    } catch (e) {
      console.error("Failed to load post:", e);
      setError("Failed to load post details.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      setError("Post title is required.");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    const postData = {
      id: isNew ? undefined : id,
      title,
      slug:
        slug ||
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, ""),
      excerpt,
      category,
      readTime,
      coverImage,
      author: {
        name: authorName,
        role: authorRole,
      },
      directAnswer,
      keyTakeaways: keyTakeaways.filter((t) => t.trim()),
      content,
      published,
      faqs: faqs.filter((f) => f.question?.trim() && f.answer?.trim()),
    };

    try {
      await saveBlogPost(postData);
      setMessage("Post saved successfully!");
      setTimeout(() => setMessage(null), 3000);
      if (isNew) {
        router.replace(`/admin/editor/${postData.slug}`);
      }
    } catch (err) {
      setError("Failed to save post: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddFaq = () => {
    setFaqs((prev) => [...prev, { question: "", answer: "" }]);
  };

  const handleRemoveFaq = (index) => {
    setFaqs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleFaqChange = (index, field, value) => {
    setFaqs((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleAddTakeaway = () => {
    setKeyTakeaways((prev) => [...prev, ""]);
  };

  const handleRemoveTakeaway = (index) => {
    setKeyTakeaways((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleTakeawayChange = (index, value) => {
    setKeyTakeaways((prev) =>
      prev.map((item, idx) => (idx === index ? value : item))
    );
  };

  // Strictly block rendering until authorized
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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400 font-mono text-sm">
        Loading post editor...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-800/80 border border-slate-700/60 p-6 rounded-3xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="p-2.5 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                {isNew ? "Create New Post" : `Editing: ${title || "Post"}`}
              </h1>
              <p className="text-xs text-slate-400">
                SEO & GEO-optimized Blog Post Editor
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isNew && slug && (
              <Link
                href={`/blog/${slug}`}
                target="_blank"
                className="px-4 py-2.5 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>Preview</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0089FF] to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-semibold transition-all shadow-lg hover:shadow-blue-500/25 flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Post</span>
                </>
              )}
            </button>
          </div>
        </header>

        {message && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center gap-2 animate-fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          {/* Main Post Settings Card */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-6 space-y-5 backdrop-blur-xl">
            <h2 className="text-base font-bold text-white border-b border-slate-700/60 pb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0089FF]" />
              Core Article Details & Metadata
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Post Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. How to Add Product Reviews to Shopify"
                  className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#0089FF]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  URL Slug (Auto-generated if empty)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g. how-to-add-product-reviews-shopify"
                  className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-slate-300 text-sm font-mono focus:outline-none focus:border-[#0089FF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Meta Excerpt / Summary (140-160 chars)
              </label>
              <textarea
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="A compelling summary of the article..."
                className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#0089FF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#0089FF]"
                >
                  <option value="Shopify Growth">Shopify Growth</option>
                  <option value="Social Proof">Social Proof</option>
                  <option value="Conversion Optimization">
                    Conversion Optimization
                  </option>
                  <option value="App Reviews">App Reviews</option>
                  <option value="Store Optimization">Store Optimization</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Read Time
                </label>
                <input
                  type="text"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="e.g. 5 min read"
                  className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#0089FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Publication Status
                </label>
                <select
                  value={published ? "true" : "false"}
                  onChange={(e) => setPublished(e.target.value === "true")}
                  className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#0089FF]"
                >
                  <option value="true">Published (Live)</option>
                  <option value="false">Draft (Hidden)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#0089FF]" />
                Cover Hero Image URL (Optional)
              </label>
              <input
                type="text"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://gnncqwaadhonofyyyiqd.supabase.co/storage/v1/object/public/blog-images/..."
                className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-slate-300 text-sm font-mono focus:outline-none focus:border-[#0089FF]"
              />
              {coverImage && (
                <div className="mt-2 relative w-48 h-28 rounded-xl overflow-hidden border border-slate-700">
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Author Details Card */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
            <h2 className="text-base font-bold text-white border-b border-slate-700/60 pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-[#0089FF]" />
              Author Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Author Name
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Trustie Team"
                  className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#0089FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Author Role
                </label>
                <input
                  type="text"
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                  placeholder="e.g. E-Commerce & Social Proof Specialist"
                  className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#0089FF]"
                />
              </div>
            </div>
          </div>

          {/* Google AI Overview / GEO Direct Answer Card */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
            <h2 className="text-base font-bold text-white border-b border-slate-700/60 pb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Google AI Overview Direct Answer (GEO Optimization)
            </h2>
            <p className="text-xs text-slate-400">
              Craft a concise 2-3 sentence high-authority answer specifically designed for Google AI Overviews and snippet extraction.
            </p>
            <textarea
              rows={3}
              value={directAnswer}
              onChange={(e) => setDirectAnswer(e.target.value)}
              placeholder="e.g. Adding product reviews to Shopify is best done using an automated app like Trustie Reviews..."
              className="w-full px-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Key Takeaways Card */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-[#0089FF]" />
                Key Article Takeaways
              </h2>
              <button
                type="button"
                onClick={handleAddTakeaway}
                className="text-xs text-[#0089FF] hover:underline flex items-center gap-1 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Takeaway
              </button>
            </div>

            <div className="space-y-3">
              {keyTakeaways.map((takeaway, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={takeaway}
                    onChange={(e) => handleTakeawayChange(idx, e.target.value)}
                    placeholder={`Takeaway #${idx + 1}`}
                    className="flex-1 px-4 py-2.5 bg-slate-900/60 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-[#0089FF]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveTakeaway(idx)}
                    className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Main TipTap HTML Article Content Editor */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
            <h2 className="text-base font-bold text-white border-b border-slate-700/60 pb-3">
              Article Content (Rich Text Editor)
            </h2>
            <p className="text-xs text-slate-400">
              Use the editor toolbar below to format headings, lead text, pro-tip boxes, blockquotes, and images.
            </p>

            <BlogEditor content={content} onChange={setContent} />
          </div>

          {/* Schema.org FAQ Section Card */}
          <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-6 space-y-4 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                Schema.org FAQ Section (Google People Also Ask)
              </h2>
              <button
                type="button"
                onClick={handleAddFaq}
                className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Add FAQ
              </button>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-900/60 border border-slate-700 space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-400">
                      FAQ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFaq(idx)}
                      className="text-red-400 hover:text-red-300 p-1 rounded-lg hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => handleFaqChange(idx, "question", e.target.value)}
                      placeholder="Question (e.g. Is Trustie Reviews free for Shopify?)"
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => handleFaqChange(idx, "answer", e.target.value)}
                      placeholder="Detailed answer..."
                      className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Save Action Bar */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-800">
            <Link
              href="/admin"
              className="text-sm font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel & Return to Dashboard
            </Link>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#0089FF] to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-semibold transition-all shadow-xl hover:shadow-blue-500/25 flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? "Saving Changes..." : "Save Post Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
