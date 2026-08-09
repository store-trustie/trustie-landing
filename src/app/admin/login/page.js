"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const router = useRouter();

  const handleLogin = (e) => {
    e.preventDefault();
    // Default admin key fallback is trustie2026 or custom
    if (password === "trustie2026" || password === process.env.NEXT_PUBLIC_ADMIN_KEY) {
      document.cookie = "trustie_admin_token=authenticated; path=/; max-age=86400";
      router.push("/admin");
    } else {
      setError("Invalid Admin Passcode.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200/80 rounded-3xl p-8 max-w-md w-full shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-[#0089FF]/10 text-[#0089FF] flex items-center justify-center mb-6 mx-auto">
          <ShieldCheck className="w-6 h-6" />
        </div>

        <h1 className="text-2xl font-bold text-center text-slate-900 mb-2">
          Trustie Admin Portal
        </h1>
        <p className="text-sm text-center text-slate-500 mb-8">
          Enter admin passcode to access blog editor & AI tools.
        </p>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Passcode
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin passcode..."
                className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:border-[#0089FF] text-slate-800 text-sm"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#0089FF] text-white text-sm font-semibold hover:bg-[#0066CC] transition-all shadow-md hover:shadow-lg"
          >
            Access Dashboard
          </button>
        </form>

        <p className="text-xs text-center text-slate-400 mt-6">
          Default Passcode: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">trustie2026</code>
        </p>
      </div>
    </div>
  );
}
