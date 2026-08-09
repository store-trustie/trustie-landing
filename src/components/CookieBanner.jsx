"use client";

import { useEffect, useState } from "react";
import { Cookie, ShieldCheck, X } from "lucide-react";
import Button from "@/components/ui/Button";

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem("trustie_cookie_consent");
    if (!consent) {
      // Delay display slightly for smooth page entry
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("trustie_cookie_consent", "granted");
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("consent", "update", {
        analytics_storage: "granted",
        ad_storage: "granted",
      });
    }
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem("trustie_cookie_consent", "denied");
    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
      });
    }
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent banner"
      className="fixed bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-50 animate-in fade-in slide-in-from-bottom-5 duration-300"
    >
      <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl p-5 shadow-2xl shadow-slate-900/10 text-slate-800">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0089FF]/10 text-[#0089FF] flex items-center justify-center shrink-0">
              <Cookie className="w-4 h-4 stroke-[2]" />
            </div>
            <h4 className="font-bold text-sm text-[#0F172A]">We value your privacy</h4>
          </div>
          <button
            onClick={handleDecline}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Close cookie banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed mb-4">
          We use essential cookies to analyze site traffic and enhance your experience. Read our{" "}
          <a href="/privacy" className="text-[#0089FF] underline font-medium hover:text-[#0076E0]">
            Privacy Policy
          </a>.
        </p>

        <div className="flex items-center gap-2 pt-1">
          <Button
            variant="primary"
            size="sm"
            onClick={handleAccept}
            className="w-full text-xs"
            icon={<ShieldCheck className="w-3.5 h-3.5" />}
          >
            Accept All
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDecline}
            className="w-full text-xs text-slate-600"
          >
            Reject Non-Essential
          </Button>
        </div>
      </div>
    </div>
  );
}
