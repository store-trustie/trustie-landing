"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Mail,
  Download,
  Trash2,
  Search,
  CheckCircle,
  Users,
  Loader2,
} from "lucide-react";

export default function AdminSubscribersPage() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Auth check
    const cookies = document.cookie;
    if (!cookies.includes("trustie_admin_token=authenticated")) {
      router.replace("/admin/login");
      return;
    }
    setIsAuthorized(true);
    loadSubscribers();
  }, [router]);

  const loadSubscribers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/subscribe");
      const data = await res.json();
      if (data.subscribers) {
        setSubscribers(data.subscribers);
      }
    } catch (e) {
      console.error("Failed to load subscribers:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, email) => {
    if (window.confirm(`Are you sure you want to delete subscriber ${email}?`)) {
      try {
        const res = await fetch(`/api/subscribe?id=${id}`, {
          method: "DELETE",
        });
        if (res.ok) {
          setSubscribers((prev) => prev.filter((s) => s.id !== id));
          setMessage(`Subscriber ${email} deleted.`);
          setTimeout(() => setMessage(null), 3000);
        }
      } catch (e) {
        alert("Failed to delete subscriber: " + e.message);
      }
    }
  };

  const handleExportCSV = () => {
    if (subscribers.length === 0) return;
    const headers = "ID,Email,Subscribed Date\n";
    const rows = subscribers
      .map(
        (s) =>
          `"${s.id}","${s.email}","${
            s.created_at ? new Date(s.created_at).toISOString() : ""
          }"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trustie-subscribers-${Date.now()}.csv`;
    a.click();
  };

  const filteredSubscribers = subscribers.filter((s) =>
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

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

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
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
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                Newsletter Subscribers
                <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono font-medium px-2.5 py-0.5 rounded-full">
                  {subscribers.length} Emails
                </span>
              </h1>
              <p className="text-sm text-slate-400">
                View and manage leads captured from your landing page
              </p>
            </div>
          </div>

          <button
            onClick={handleExportCSV}
            disabled={subscribers.length === 0}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </header>

        {message && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm flex items-center gap-2 animate-fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscriber emails..."
            className="w-full pl-11 pr-4 py-3 bg-slate-800/80 border border-slate-700/60 rounded-2xl text-slate-200 placeholder-slate-400 text-sm focus:outline-none focus:border-[#0089FF]"
          />
        </div>

        {/* Subscribers Table */}
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl overflow-hidden backdrop-blur-xl">
          {loading ? (
            <div className="p-12 text-center text-slate-400 font-mono text-sm">
              Loading subscriber emails...
            </div>
          ) : filteredSubscribers.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              No subscriber emails found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900/50 text-xs uppercase text-slate-400 tracking-wider font-mono border-b border-slate-700/60">
                  <tr>
                    <th className="py-4 px-6">Email Address</th>
                    <th className="py-4 px-6">Subscribed Date</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {filteredSubscribers.map((sub) => (
                    <tr
                      key={sub.id || sub.email}
                      className="hover:bg-slate-700/30 transition-colors"
                    >
                      <td className="py-4 px-6 font-semibold text-white">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-[#0089FF] shrink-0" />
                          <span>{sub.email}</span>
                        </div>
                      </td>

                      <td className="py-4 px-6 whitespace-nowrap text-xs text-slate-400 font-mono">
                        {sub.created_at
                          ? new Date(sub.created_at).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )
                          : "Recent"}
                      </td>

                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleDelete(sub.id, sub.email)}
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                          title="Delete Subscriber"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
