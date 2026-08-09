"use client";

import { useState } from "react";
import { Sparkles, Loader2, X, Check } from "lucide-react";

export default function AiGeneratorModal({ isOpen, onClose, onGenerated }) {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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

    try {
      const res = await fetch("/api/admin/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: topic, language }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to generate AI article.");
      }

      onGenerated(data.post);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-[#0089FF]/10 text-[#0089FF] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900">AI Blog Post Generator</h3>
            <p className="text-sm text-slate-500">Powered by Google Cloud Gemini 2.5 Flash</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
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

        <div className="mt-8 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-800 transition-colors"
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
                Generating Article...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Article
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
