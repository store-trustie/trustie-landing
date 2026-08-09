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
} from "lucide-react";

export default function AdminSubscribersPage() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Auth check
    const cookies = document.cookie;
    if (!cookies.includes("trustie_admin_token=authenticated")) {
      router.push("/admin/login");
      return;
    }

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
      console.warn("Failed to load subscribers:", e);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    if (subscribers.length === 0) return;

    const headers = "Email,Subscribed Date\n";
    const rows = subscribers
      .map(
        (s) =>
          `"${s.email}","${
            s.created_at
              ? new Date(s.created_at).toLocaleString()
              : "N/A"
          }"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trustie-newsletter-leads-${Date.now()}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-slate-800 pb-20">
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
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0089FF]" />
              <h1 className="font-bold text-slate-900 text-lg">
                Newsletter Leads & Subscribers
              </h1>
            </div>
          </div>

          <button
            onClick={exportCSV}
            disabled={subscribers.length === 0}
            className="px-4 py-2 rounded-xl bg-[#0089FF] hover:bg-[#0076E0] text-white text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Metric Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 mb-8 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
              Total Lead Subscribers
            </div>
            <div className="text-3xl font-extrabold text-[#0F172A]">
              {subscribers.length}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#0089FF]/10 text-[#0089FF] flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subscribers by email..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-[#0089FF]"
            />
          </div>
        </div>

        {/* Table List */}
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
          {loading ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Loading subscribers...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">
              No subscribers captured yet. Newsletter form submissions will appear here automatically!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-semibold">
                  <tr>
                    <th className="py-4 px-6">Email Address</th>
                    <th className="py-4 px-6">Subscribed Date</th>
                    <th className="py-4 px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((sub, idx) => (
                    <tr key={sub.id || idx} className="hover:bg-slate-50/60">
                      <td className="py-4 px-6 font-semibold text-slate-900 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-[#0089FF]" />
                        {sub.email}
                      </td>
                      <td className="py-4 px-6 text-slate-500 text-xs">
                        {sub.created_at
                          ? new Date(sub.created_at).toLocaleString("en-US", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Recently"}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                          <CheckCircle className="w-3 h-3 text-emerald-500" />
                          Subscribed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
