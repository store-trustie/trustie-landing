"use client";

import { useState } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccess(true);
        setEmail("");
      } else {
        setError(data.error || "Failed to subscribe.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-[32px] p-8 sm:p-12 shadow-xl mb-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-slate-800">
      <div className="lg:col-span-7">
        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">
          Subscribe to our newsletter
        </h3>
        <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
          Subscribe to our newsletter and be the first to receive insights, Shopify growth guides, and expert tips on optimizing your store.
        </p>
      </div>

      <div className="lg:col-span-5">
        {success ? (
          <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 text-sm flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Thank you for subscribing! We'll keep you updated.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Stay up to date
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-[#0089FF]"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-2xl bg-[#0089FF] hover:bg-[#0076E0] text-white font-semibold text-sm transition-all whitespace-nowrap shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Subscribe"}
              </button>
            </div>

            {error && (
              <div className="text-xs text-red-400 flex items-center gap-1.5 mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{error}</span>
              </div>
            )}

            <p className="text-[11px] text-slate-400">
              By subscribing you agree to our Privacy Policy.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
