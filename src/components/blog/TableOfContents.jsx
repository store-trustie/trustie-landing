"use client";

import { useState, useEffect } from "react";
import { List } from "lucide-react";

export default function TableOfContents({ htmlContent }) {
  const [headings, setHeadings] = useState([]);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    // Parse H2 headings from the rendered DOM
    const articleContainer = document.querySelector("article");
    if (!articleContainer) return;

    const h2Elements = Array.from(articleContainer.querySelectorAll("h2"));
    const items = h2Elements.map((h2, idx) => {
      const id = h2.id || `heading-${idx}`;
      h2.id = id;
      return {
        id,
        text: h2.innerText || h2.textContent,
      };
    });

    setHeadings(items);

    // ScrollSpy to highlight active heading
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 120;
      for (let i = h2Elements.length - 1; i >= 0; i--) {
        const el = h2Elements[i];
        if (el.offsetTop <= scrollPosition) {
          setActiveId(el.id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [htmlContent]);

  if (headings.length === 0) return null;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 pb-2 border-b border-slate-100">
        <List className="w-4 h-4 text-[#0089FF]" />
        <span>Table of Contents</span>
      </div>

      <nav className="space-y-2 text-xs font-medium">
        {headings.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`block py-1.5 px-3 rounded-lg transition-all line-clamp-1 ${
              activeId === item.id
                ? "bg-[#0089FF]/10 text-[#0089FF] font-bold border-l-2 border-[#0089FF]"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
          >
            {item.text}
          </a>
        ))}
      </nav>
    </div>
  );
}
