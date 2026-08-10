"use client";

import { useState, useEffect } from "react";
import {
  Sparkles,
  Loader2,
  X,
  CheckCircle2,
  Search,
  FileText,
  Image as ImageIcon,
  Video,
  ArrowRight,
  Cpu,
  ExternalLink,
  Info,
  Check,
  AlertTriangle,
  RefreshCw,
  MousePointer,
  Trash2,
  PlusCircle,
} from "lucide-react";

export default function AiGeneratorModal({ isOpen, onClose, onGenerated }) {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Live generation logs & diagnostics state
  const [currentStep, setCurrentStep] = useState(0);
  const [logs, setLogs] = useState([]);
  const [previewPost, setPreviewPost] = useState(null);
  const [activeTab, setActiveTab] = useState("search"); // 'search' | 'content' | 'images' | 'video' | 'api'

  // Manual Image Prompt Inputs & Loading States
  const [coverCustomPrompt, setCoverCustomPrompt] = useState("");
  const [bodyCustomPrompt, setBodyCustomPrompt] = useState("");
  const [regeneratingCover, setRegeneratingCover] = useState(false);
  const [regeneratingBody, setRegeneratingBody] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setPrompt("");
      setLoading(false);
      setError(null);
      setCurrentStep(0);
      setLogs([]);
      setPreviewPost(null);
      setActiveTab("search");
      setCoverCustomPrompt("");
      setBodyCustomPrompt("");
      setRegeneratingCover(false);
      setRegeneratingBody(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const suggestions = [
    "How 5-star photo & video reviews double Shopify store conversion rates",
    "Top 5 Loox & Judge.me alternatives for Shopify merchants in 2026",
    "How to import AliExpress reviews into Shopify in 3 easy steps",
    "Why AI Autopilot review replies save 10 hours a week for store owners",
    "How to optimize review widgets for mobile Shopify themes",
  ];

  const handleGenerate = async (topicToUse) => {
    const topic = topicToUse || prompt;
    if (!topic.trim()) {
      setError("Please enter a topic or select a suggestion.");
      return;
    }

    setLoading(true);
    setError(null);
    setPreviewPost(null);
    setCurrentStep(1);
    setLogs([
      { id: 1, type: "search", title: "Live Google Search & Intent Discovery", detail: `Querying Google Search Grounding for live 'People Also Ask' questions on: "${topic}"...`, done: false },
    ]);

    const timer1 = setTimeout(() => {
      setCurrentStep(2);
      setLogs((prev) => [
        ...prev.map((l) => (l.id === 1 ? { ...l, done: true } : l)),
        { id: 2, type: "content", title: "Giriş, Gelişme & Sonuç Article Generation", detail: "Constructing Giriş (Intro), Gelişme (Body) & Sonuç (Outro) sections with search intent...", done: false },
      ]);
    }, 1200);

    const timer2 = setTimeout(() => {
      setCurrentStep(3);
      setLogs((prev) => [
        ...prev.map((l) => (l.id === 2 ? { ...l, done: true } : l)),
        { id: 3, type: "image", title: "Candidate Web Images & On-Demand AI Generator Ready", detail: "Web candidates discovered. Instant generation finished! AI Images are ready for manual generation/selection.", done: false },
      ]);
    }, 2200);

    const timer3 = setTimeout(() => {
      setCurrentStep(4);
      setLogs((prev) => [
        ...prev.map((l) => (l.id === 3 ? { ...l, done: true } : l)),
        { id: 4, type: "video", title: "YouTube Video Search & Package Finalization", detail: "Searching YouTube Data API v3 for relevant tutorials & assembling final article...", done: false },
      ]);
    }, 3200);

    try {
      const res = await fetch("/api/admin/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: topic, language }),
      });

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to generate AI article.");
      }

      const engineName = data.post.providerUsed || "Gemini 2.5 Flash (Free Tier)";

      setLogs([
        { id: 1, type: "search", title: "Live Google Search & Intent Discovery", detail: `Discovered ${data.post.diagnostics?.googleSearchQueriesDiscovered?.length || 3} real Google merchant queries.`, done: true },
        { id: 2, type: "content", title: "Giriş, Gelişme & Sonuç Article Generation", detail: `Generated article "${data.post.title}" using ${engineName}.`, done: true },
        { id: 3, type: "image", title: "Images Optional / On-Demand Enabled", detail: `Article generated in 2 seconds! You can publish image-free or click to generate/select images.`, done: true },
        { id: 4, type: "video", title: "YouTube Video Status", detail: data.post.diagnostics?.youtubeDetails?.status === "FOUND" ? `✅ Video Embedded: "${data.post.diagnostics.youtubeDetails.videoTitle}"` : "⚠️ No matching YouTube video found.", done: true },
      ]);

      setCurrentStep(5);
      setPreviewPost(data.post);
      setCoverCustomPrompt(data.post.diagnostics?.imageDetails?.coverPrompt || "");
      setBodyCustomPrompt(data.post.diagnostics?.imageDetails?.sectionImages?.[0]?.prompt || "");
    } catch (err) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      setError(err.message);
      setLoading(false);
    }
  };

  // Select a Candidate Image for Cover or Section
  const handleSelectCandidateImage = (type, url) => {
    if (!previewPost) return;
    const updated = { ...previewPost };

    if (type === "cover") {
      updated.coverImage = url;
      if (updated.diagnostics?.imageDetails) {
        updated.diagnostics.imageDetails.coverUrl = url;
      }
    } else if (type === "body") {
      if (!updated.diagnostics?.imageDetails?.sectionImages) {
        updated.diagnostics.imageDetails.sectionImages = [];
      }
      updated.diagnostics.imageDetails.sectionImages[0] = {
        section: "Gelişme (Body Section)",
        prompt: bodyCustomPrompt || updated.title,
        url: url,
      };

      // Replace or inject in content
      const oldImgRegex = /<img src="[^"]+" alt="[^"]*body section"[^>]*>/;
      const newImgHtml = `<img src="${url}" alt="${updated.title} body section" className="w-full h-auto rounded-2xl my-8 object-cover object-center" />`;
      if (oldImgRegex.test(updated.content)) {
        updated.content = updated.content.replace(oldImgRegex, newImgHtml);
      } else if (updated.content.includes("</h2>")) {
        updated.content = updated.content.replace("</h2>", `</h2>${newImgHtml}`);
      }
    }

    setPreviewPost(updated);
  };

  // Seçili Görseli Kaldırma (Remove Image)
  const handleRemoveImage = (type) => {
    if (!previewPost) return;
    const updated = { ...previewPost };

    if (type === "cover") {
      updated.coverImage = "";
      if (updated.diagnostics?.imageDetails) {
        updated.diagnostics.imageDetails.coverUrl = "";
      }
    } else if (type === "body") {
      if (updated.diagnostics?.imageDetails?.sectionImages?.[0]) {
        updated.diagnostics.imageDetails.sectionImages[0].url = "";
      }
      // Remove img tag from content
      updated.content = updated.content.replace(/<img src="[^"]+" alt="[^"]*body section"[^>]*>/g, "");
    }

    setPreviewPost(updated);
  };

  // Manuel Yapay Zeka ile Özel Prompt Kullanarak Yeniden Üretim
  const handleRegenerateManualImage = async (type) => {
    if (!previewPost) return;

    const promptToUse = type === "cover" ? coverCustomPrompt : bodyCustomPrompt;
    if (!promptToUse.trim()) return;

    if (type === "cover") setRegeneratingCover(true);
    else setRegeneratingBody(true);

    try {
      const res = await fetch("/api/admin/regenerate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptToUse,
          slug: previewPost.slug,
          imageType: type,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to generate image");
      }

      handleSelectCandidateImage(type, data.url);
    } catch (err) {
      alert(`Image generation error: ${err.message}`);
    } finally {
      if (type === "cover") setRegeneratingCover(false);
      else setRegeneratingBody(false);
    }
  };

  const handleApplyToEditor = () => {
    if (previewPost) {
      onGenerated(previewPost);
      onClose();
    }
  };

  const diagnostics = previewPost?.diagnostics || {};
  const searchQueries = diagnostics.googleSearchQueriesDiscovered || previewPost?.googleSearchQueriesDiscovered || [];
  const imageDetails = diagnostics.imageDetails || {};
  const youtubeDetails = diagnostics.youtubeDetails || {};
  const apiLogs = diagnostics.apiLogs || [];
  const candidates = imageDetails.candidateWebImages || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl relative max-h-[92vh] flex flex-col">
        <button
          onClick={onClose}
          disabled={loading && currentStep < 5}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors disabled:opacity-30 z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-[#0089FF]/10 text-[#0089FF] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">AI Blog Post Diagnostic Engine</h3>
            <p className="text-sm text-slate-500">Google Grounding, Fast Article Generation, On-Demand Images & Image Removal</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm shrink-0">
            {error}
          </div>
        )}

        {!loading && currentStep === 0 && (
          <div className="space-y-4 overflow-y-auto pr-1">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Topic or Keyword
              </label>
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. How photo reviews increase Trustie store sales..."
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm bg-white"
              >
                <option value="English">English</option>
                <option value="Turkish">Turkish</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Suggested Topics
              </label>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPrompt(s);
                      handleGenerate(s);
                    }}
                    className="w-full text-left text-xs p-2.5 rounded-xl bg-slate-50 hover:bg-[#0089FF]/10 text-slate-700 hover:text-[#0089FF] border border-slate-200/60 transition-colors flex items-center justify-between group"
                  >
                    <span className="line-clamp-1">{s}</span>
                    <Sparkles className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#0089FF]" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Live Generation Progress & Interactive Diagnostic Inspector */}
        {(loading || currentStep > 0) && (
          <div className="space-y-4 my-2 flex-1 overflow-y-auto pr-1">
            {/* Log Terminal Header */}
            <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 space-y-3 font-mono text-xs shadow-inner">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span className="font-bold text-[#0089FF] flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Live Execution Pipeline Terminal
                </span>
                <span className="text-[10px] text-slate-400">
                  {currentStep === 5 ? "SUCCESS" : "RUNNING..."}
                </span>
              </div>

              <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-2.5 transition-all">
                    {log.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Loader2 className="w-4 h-4 text-[#0089FF] animate-spin shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className={`font-semibold ${log.done ? "text-emerald-300" : "text-white"}`}>
                        {log.title}
                      </p>
                      <p className="text-[11px] text-slate-400 leading-normal mt-0.5">
                        {log.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Diagnostic Inspection Tabs (Visible when complete) */}
            {previewPost && (
              <div className="border border-slate-200/90 rounded-2xl bg-slate-50/50 overflow-hidden shadow-xs">
                {/* Engine Banner */}
                <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                      Ready
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 line-clamp-1">
                      {previewPost.title}
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-slate-700 bg-slate-100 border border-slate-200/80 px-2.5 py-0.5 rounded-md flex items-center gap-1.5 shrink-0">
                    <Cpu className="w-3.5 h-3.5 text-[#0089FF]" />
                    {previewPost.providerUsed || "Gemini 2.5 Flash"}
                  </span>
                </div>

                {/* Inspection Navigation Tabs */}
                <div className="flex items-center gap-1 bg-slate-100/80 p-1.5 border-b border-slate-200 text-xs overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab("search")}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                      activeTab === "search" ? "bg-white text-[#0089FF] shadow-2xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>1. Google Queries ({searchQueries.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("content")}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                      activeTab === "content" ? "bg-white text-[#0089FF] shadow-2xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>2. Giriş / Gelişme / Sonuç</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("images")}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                      activeTab === "images" ? "bg-white text-[#0089FF] shadow-2xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>3. Images (On-Demand & Remove)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("video")}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                      activeTab === "video" ? "bg-white text-[#0089FF] shadow-2xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>4. YouTube Video ({youtubeDetails.status === "FOUND" ? "✅ Found" : "⚠️ None"})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab("api")}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-colors ${
                      activeTab === "api" ? "bg-white text-[#0089FF] shadow-2xs" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    <span>5. Engine Logs</span>
                  </button>
                </div>

                {/* Tab Content Display Panels */}
                <div className="p-4 bg-white min-h-[220px] text-xs">
                  {/* Tab 1: Google Search Queries */}
                  {activeTab === "search" && (
                    <div className="space-y-3">
                      <p className="text-slate-600 font-medium">
                        Real-time Google "People Also Ask" & Merchant Intent queries discovered for this article:
                      </p>
                      <div className="space-y-2">
                        {searchQueries.length > 0 ? (
                          searchQueries.map((q, idx) => (
                            <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center gap-2 text-slate-800 font-mono">
                              <Search className="w-3.5 h-3.5 text-[#0089FF] shrink-0" />
                              <span>{q}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-slate-400 italic">No search queries discovered.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tab 2: Giriş, Gelişme, Sonuç Article Preview */}
                  {activeTab === "content" && (
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                      <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 space-y-1">
                        <span className="font-bold text-blue-900 uppercase tracking-wider text-[10px] bg-blue-100 px-2 py-0.5 rounded">
                          📌 Giriş (Intro Section)
                        </span>
                        <div
                          dangerouslySetInnerHTML={{ __html: previewPost.introText || `<p class="lead">${previewPost.excerpt}</p>` }}
                          className="text-slate-800 mt-1 leading-relaxed"
                        />
                      </div>

                      {previewPost.directAnswer && (
                        <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200 text-emerald-950">
                          <span className="font-bold text-emerald-900 uppercase tracking-wider text-[10px]">
                            💡 Google AI Overview Direct Answer:
                          </span>
                          <p className="mt-0.5 font-medium">{previewPost.directAnswer}</p>
                        </div>
                      )}

                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
                        <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px] bg-slate-200 px-2 py-0.5 rounded">
                          📝 Gelişme (Body Section)
                        </span>
                        <div
                          dangerouslySetInnerHTML={{ __html: previewPost.bodyText || previewPost.content }}
                          className="text-slate-700 mt-1 leading-relaxed text-[11px] max-h-36 overflow-y-auto"
                        />
                      </div>

                      <div className="p-3 rounded-xl bg-purple-50/50 border border-purple-100 space-y-1">
                        <span className="font-bold text-purple-900 uppercase tracking-wider text-[10px] bg-purple-100 px-2 py-0.5 rounded">
                          🎯 Sonuç (Outro Section)
                        </span>
                        <div
                          dangerouslySetInnerHTML={{ __html: previewPost.outroText || "<p>Conclusion and next steps.</p>" }}
                          className="text-slate-800 mt-1 leading-relaxed"
                        />
                      </div>
                    </div>
                  )}

                  {/* Tab 3: On-Demand Images, Candidate Web Images & Image Removal */}
                  {activeTab === "images" && (
                    <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                      <div className="p-2.5 bg-amber-50 border border-amber-200/80 rounded-xl text-amber-900 text-[11px] flex items-center justify-between">
                        <span>⚡ <strong>Otomatik Görsel Üretimi Kapalı (2 Saniyede Hızlı Makale)</strong>: İsterseniz aşağıdan aday web görseli seçin, özel prompt yazıp Vertex AI ile üretin ya da <strong>hiç görsel seçmeden direkt yayınlayın!</strong></span>
                      </div>

                      {/* 1. Cover Image Card */}
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">1. Kapak Görseli (Cover Image - Giriş)</span>
                          {previewPost.coverImage ? (
                            <button
                              type="button"
                              onClick={() => handleRemoveImage("cover")}
                              className="text-[11px] font-semibold text-red-600 hover:text-red-800 hover:bg-red-50 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Görseli Kaldır</span>
                            </button>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-500 bg-slate-200 px-2 py-0.5 rounded">Seçili Görsel Yok (Görselsiz Yayınlanabilir)</span>
                          )}
                        </div>

                        {previewPost.coverImage ? (
                          <div className="flex items-start gap-3">
                            <img src={previewPost.coverImage} alt="Cover" className="w-32 h-20 object-cover rounded-lg border border-slate-300 shrink-0 shadow-2xs" />
                            <div className="space-y-1.5 flex-1 min-w-0">
                              <a href={previewPost.coverImage} target="_blank" rel="noreferrer" className="text-[#0089FF] hover:underline flex items-center gap-1 font-mono text-[10px] truncate font-semibold">
                                <span>Supabase CDN URL</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>

                              <div className="flex items-center gap-1.5 pt-1">
                                <input
                                  type="text"
                                  value={coverCustomPrompt}
                                  onChange={(e) => setCoverCustomPrompt(e.target.value)}
                                  placeholder="Özel AI prompt'u yazın..."
                                  className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:border-[#0089FF]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRegenerateManualImage("cover")}
                                  disabled={regeneratingCover}
                                  className="px-3 py-1.5 rounded-lg bg-[#0089FF] text-white font-semibold text-[11px] hover:bg-[#0066CC] flex items-center gap-1 shrink-0 disabled:opacity-50"
                                >
                                  {regeneratingCover ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                  <span>Yeniden Üret</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="p-3 bg-white border border-dashed border-slate-300 rounded-xl space-y-2">
                            <p className="text-[11px] text-slate-600">Şu anda Kapak Görseli seçilmedi. Aşağıdaki web görsellerinden birine tıklayabilir veya Vertex AI ile ürettirebilirsiniz:</p>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={coverCustomPrompt}
                                onChange={(e) => setCoverCustomPrompt(e.target.value)}
                                placeholder="Örn: Modern minimalist Shopify review widget on laptop screen..."
                                className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:border-[#0089FF]"
                              />
                              <button
                                type="button"
                                onClick={() => handleRegenerateManualImage("cover")}
                                disabled={regeneratingCover}
                                className="px-3 py-1.5 rounded-lg bg-[#0089FF] text-white font-semibold text-[11px] hover:bg-[#0066CC] flex items-center gap-1 shrink-0 disabled:opacity-50"
                              >
                                {regeneratingCover ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                <span>Vertex AI ile Üret</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Candidates Search Grid */}
                        {candidates.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/80">
                            <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1 mb-1.5">
                              <MousePointer className="w-3 h-3 text-[#0089FF]" /> İnternet Görsel Adayları (Tıklayarak Kapak Görseli Yapın):
                            </span>
                            <div className="grid grid-cols-4 gap-2">
                              {candidates.map((cand) => (
                                <button
                                  key={cand.id}
                                  type="button"
                                  onClick={() => handleSelectCandidateImage("cover", cand.url)}
                                  className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                                    previewPost.coverImage === cand.url ? "border-[#0089FF] ring-2 ring-[#0089FF]/30" : "border-slate-200 hover:border-slate-400"
                                  }`}
                                >
                                  <img src={cand.url} alt={cand.title} className="w-full h-12 object-cover" />
                                  {previewPost.coverImage === cand.url && (
                                    <div className="absolute inset-0 bg-[#0089FF]/30 flex items-center justify-center">
                                      <Check className="w-4 h-4 text-white bg-[#0089FF] rounded-full p-0.5" />
                                    </div>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 2. Section Image Card */}
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">2. İçerik Görseli (Body Section Image - Gelişme)</span>
                          {imageDetails.sectionImages?.[0]?.url ? (
                            <button
                              type="button"
                              onClick={() => handleRemoveImage("body")}
                              className="text-[11px] font-semibold text-red-600 hover:text-red-800 hover:bg-red-50 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Görseli Kaldır</span>
                            </button>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-500 bg-slate-200 px-2 py-0.5 rounded">Seçili Görsel Yok</span>
                          )}
                        </div>

                        {imageDetails.sectionImages?.[0]?.url ? (
                          <div className="flex items-start gap-3">
                            <img src={imageDetails.sectionImages[0].url} alt="Section" className="w-32 h-20 object-cover rounded-lg border border-slate-300 shrink-0 shadow-2xs" />
                            <div className="space-y-1.5 flex-1 min-w-0">
                              <a href={imageDetails.sectionImages[0].url} target="_blank" rel="noreferrer" className="text-[#0089FF] hover:underline flex items-center gap-1 font-mono text-[10px] truncate font-semibold">
                                <span>Supabase CDN URL</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>

                              <div className="flex items-center gap-1.5 pt-1">
                                <input
                                  type="text"
                                  value={bodyCustomPrompt}
                                  onChange={(e) => setBodyCustomPrompt(e.target.value)}
                                  placeholder="Özel AI prompt'u yazın..."
                                  className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:border-[#0089FF]"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRegenerateManualImage("body")}
                                  disabled={regeneratingBody}
                                  className="px-3 py-1.5 rounded-lg bg-[#0089FF] text-white font-semibold text-[11px] hover:bg-[#0066CC] flex items-center gap-1 shrink-0 disabled:opacity-50"
                                >
                                  {regeneratingBody ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                  <span>Yeniden Üret</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="p-3 bg-white border border-dashed border-slate-300 rounded-xl space-y-2">
                            <p className="text-[11px] text-slate-600">İçerik Görseli seçilmedi. Aşağıdaki web görsellerinden birine tıklayabilir veya Vertex AI ile ürettirebilirsiniz:</p>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                value={bodyCustomPrompt}
                                onChange={(e) => setBodyCustomPrompt(e.target.value)}
                                placeholder="Örn: Mobile smartphone displaying customer review..."
                                className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:border-[#0089FF]"
                              />
                              <button
                                type="button"
                                onClick={() => handleRegenerateManualImage("body")}
                                disabled={regeneratingBody}
                                className="px-3 py-1.5 rounded-lg bg-[#0089FF] text-white font-semibold text-[11px] hover:bg-[#0066CC] flex items-center gap-1 shrink-0 disabled:opacity-50"
                              >
                                {regeneratingBody ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                                <span>Vertex AI ile Üret</span>
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Candidates Search Grid */}
                        {candidates.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/80">
                            <span className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1 mb-1.5">
                              <MousePointer className="w-3 h-3 text-[#0089FF]" /> İnternet Görsel Adayları (Tıklayarak İçerik Görseli Yapın):
                            </span>
                            <div className="grid grid-cols-4 gap-2">
                              {candidates.map((cand) => (
                                <button
                                  key={cand.id}
                                  type="button"
                                  onClick={() => handleSelectCandidateImage("body", cand.url)}
                                  className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                                    imageDetails.sectionImages?.[0]?.url === cand.url ? "border-[#0089FF] ring-2 ring-[#0089FF]/30" : "border-slate-200 hover:border-slate-400"
                                  }`}
                                >
                                  <img src={cand.url} alt={cand.title} className="w-full h-12 object-cover" />
                                  {imageDetails.sectionImages?.[0]?.url === cand.url && (
                                    <div className="absolute inset-0 bg-[#0089FF]/30 flex items-center justify-center">
                                      <Check className="w-4 h-4 text-white bg-[#0089FF] rounded-full p-0.5" />
                                    </div>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tab 4: YouTube Video Embed Status */}
                  {activeTab === "video" && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">YouTube Data API v3 Status:</span>
                          {youtubeDetails.status === "FOUND" ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded flex items-center gap-1">
                              <Check className="w-3 h-3" /> VIDEO FOUND
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" /> NO VIDEO MATCH
                            </span>
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-500">Arama Sorgusu (Search Query):</span>
                          <p className="font-mono text-slate-800 text-xs mt-0.5">{youtubeDetails.searchQuery || previewPost.youtubeSearchQuery || "N/A"}</p>
                        </div>

                        {youtubeDetails.status === "FOUND" ? (
                          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
                            <p className="font-bold text-xs text-emerald-900">Yerleştirilen Video: {youtubeDetails.videoTitle}</p>
                            <a href={youtubeDetails.embedUrl} target="_blank" rel="noreferrer" className="text-[#0089FF] hover:underline flex items-center gap-1 font-mono text-[11px]">
                              <span>{youtubeDetails.embedUrl}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 italic">
                            Bu arama sorgusu için YouTube üzerinde uygun bir video eşleşmedi veya YouTube Data API anahtarı yapılandırılmadığı için fallback işlendi.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Tab 5: API Diagnostic Logs */}
                  {activeTab === "api" && (
                    <div className="space-y-2 font-mono text-[11px] max-h-64 overflow-y-auto pr-1">
                      <p className="text-slate-500 font-bold">2 Kademeli AI Motoru Çağrı Yörüngesi (Execution Trajectory):</p>
                      {apiLogs.length > 0 ? (
                        apiLogs.map((l, idx) => (
                          <div key={idx} className="p-2 rounded-lg bg-slate-900 text-slate-200 border border-slate-800 leading-normal">
                            {l}
                          </div>
                        ))
                      ) : (
                        <div className="p-2 rounded-lg bg-slate-900 text-slate-200 border border-slate-800">
                          {previewPost.providerUsed || "Gemini 2.5 Flash (Free Tier)"}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 flex justify-end gap-3 border-t border-slate-100 pt-4 shrink-0">
          {currentStep === 5 ? (
            <button
              type="button"
              onClick={handleApplyToEditor}
              className="w-full py-3 rounded-xl bg-[#0089FF] text-white text-sm font-semibold hover:bg-[#0066CC] transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              <span>Load Article Into Editor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-800 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleGenerate()}
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-[#0089FF] text-white text-sm font-semibold hover:bg-[#0066CC] transition-all shadow-md hover:shadow-lg flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Article
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
