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
} from "lucide-react";

export default function AdminEditorPage({ params }) {
  const resolvedParams = use(params);
  const id = resolvedParams.id;
  const isNew = id === "new";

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
    // Basic auth check
    const cookies = document.cookie;
    if (!cookies.includes("trustie_admin_token=authenticated")) {
      router.push("/admin/login");
      return;
    }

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
      } else {
        setError("Article not found in database or static files.");
      }
    } catch (e) {
      setError(`Failed to load post: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTitleChange = (val) => {
    setTitle(val);
    if (isNew && !slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "")
      );
    }
  };

  // Key Takeaways Handlers
  const handleAddKeyTakeaway = () => {
    setKeyTakeaways([...keyTakeaways, ""]);
  };

  const handleKeyTakeawayChange = (index, value) => {
    const updated = [...keyTakeaways];
    updated[index] = value;
    setKeyTakeaways(updated);
  };

  const handleRemoveKeyTakeaway = (index) => {
    setKeyTakeaways(keyTakeaways.filter((_, i) => i !== index));
  };

  // FAQ Handlers
  const handleAddFaq = () => {
    setFaqs([...faqs, { question: "", answer: "" }]);
  };

  const handleFaqChange = (index, field, value) => {
    const updated = [...faqs];
    updated[index][field] = value;
    setFaqs(updated);
  };

  const handleRemoveFaq = (index) => {
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!title.trim() || !slug.trim()) {
      setError("Title and Slug are required.");
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await saveBlogPost({
        id: isNew ? undefined : id,
        title,
        slug,
        excerpt,
        category,
        readTime,
        coverImage,
        authorName,
        authorRole,
        directAnswer,
        keyTakeaways,
        content,
        published,
        faqs,
      });

      setMessage("Blog post saved & updated successfully!");
      setTimeout(() => {
        router.push("/admin");
      }, 1000);
    } catch (err) {
      setError(
        err.message || "Failed to save blog post. Verify Supabase connection."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-8 h-8 border-3 border-[#0089FF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500 font-medium">Loading article data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-slate-800 pb-24">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="font-bold text-slate-900 text-lg">
              {isNew ? "Create New Article" : "Advanced Article Editor"}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {slug && (
              <Link
                href={`/blog/${slug}`}
                target="_blank"
                className="text-xs font-semibold text-slate-600 hover:text-[#0089FF] transition-colors flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100"
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </Link>
            )}

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-2 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 rounded text-[#0089FF] focus:ring-[#0089FF]"
              />
              Publish Post
            </label>

            <button
              onClick={handleSave}
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#0089FF] text-white text-sm font-semibold hover:bg-[#0076E0] transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? (
                <>Saving...</>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Post
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Editor Body */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {message && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            {message}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-8">
          {/* Metadata & Media Section */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">
              Article Metadata & SEO Info
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Article Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. How to Collect 5-Star Photo Reviews on Shopify"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-900 font-semibold text-base"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  URL Slug *
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="how-to-collect-5-star-photo-reviews"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-700 font-mono text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Category
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Shopify Growth"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Read Time
                </label>
                <input
                  type="text"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="5 min read"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-[#0089FF]" /> Author Name & Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Trustie Team"
                    className="w-full px-3 py-3 border border-slate-200 rounded-xl text-slate-800 text-xs"
                  />
                  <input
                    type="text"
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    placeholder="E-Commerce Expert"
                    className="w-full px-3 py-3 border border-slate-200 rounded-xl text-slate-800 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Cover Image Input with Live Preview */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5 text-[#0089FF]" /> Cover Image URL
              </label>
              <input
                type="text"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm mb-3"
              />

              {coverImage && (
                <div className="w-full h-36 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  <img
                    src={coverImage}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Excerpt / Meta Description
              </label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={2}
                placeholder="Brief summary for search engines and post previews..."
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm"
              />
            </div>

            {/* GEO Direct Answer Block */}
            <div className="bg-[#0089FF]/5 border border-[#0089FF]/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-[#0089FF]" />
                <label className="text-xs font-bold text-[#0089FF] uppercase tracking-wider">
                  Google AI Overviews / Direct Answer Block (GEO)
                </label>
              </div>
              <textarea
                value={directAnswer}
                onChange={(e) => setDirectAnswer(e.target.value)}
                rows={3}
                placeholder="A concise 2-3 sentence high-authority answer specifically designed to be extracted by Google AI Overviews..."
                className="w-full px-4 py-3 border border-[#0089FF]/30 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm bg-white"
              />
            </div>

            {/* Key Takeaways Section */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                  <ListOrdered className="w-3.5 h-3.5 text-[#0089FF]" /> Key Takeaways List
                </label>
                <button
                  type="button"
                  onClick={handleAddKeyTakeaway}
                  className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3 h-3" /> Add Takeaway
                </button>
              </div>

              {keyTakeaways.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No takeaways added yet.</p>
              ) : (
                <div className="space-y-2">
                  {keyTakeaways.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleKeyTakeawayChange(idx, e.target.value)}
                        placeholder={`Takeaway #${idx + 1}`}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-slate-800 text-sm bg-white focus:outline-none focus:border-[#0089FF]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveKeyTakeaway(idx)}
                        className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Rich Content Editor */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">
              Article Content (WYSIWYG Visual Editor & HTML Source Switcher)
            </h2>

            <BlogEditor content={content} onChange={(html) => setContent(html)} />
          </div>

          {/* FAQs Section */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#0089FF]" />
                <h2 className="text-lg font-bold text-slate-900">
                  Article FAQs (Schema.org FAQPage)
                </h2>
              </div>
              <button
                type="button"
                onClick={handleAddFaq}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add FAQ
              </button>
            </div>

            {faqs.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                No FAQs added yet. Click "Add FAQ" to add schema questions.
              </p>
            ) : (
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200 relative group"
                  >
                    <button
                      type="button"
                      onClick={() => handleRemoveFaq(index)}
                      className="absolute top-3 right-3 text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      title="Remove FAQ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="space-y-3 pr-8">
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) =>
                          handleFaqChange(index, "question", e.target.value)
                        }
                        placeholder={`Question #${index + 1}`}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-900 font-semibold text-sm bg-white"
                      />
                      <textarea
                        value={faq.answer}
                        onChange={(e) =>
                          handleFaqChange(index, "answer", e.target.value)
                        }
                        rows={2}
                        placeholder={`Answer #${index + 1}`}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
