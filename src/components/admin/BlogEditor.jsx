"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { useEffect, useState } from "react";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Undo,
  Redo,
  Link as LinkIcon,
  ImageIcon,
  Code,
  Eye,
} from "lucide-react";

export default function BlogEditor({ content, onChange }) {
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const [rawHtml, setRawHtml] = useState(content || "");

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-[#0089FF] underline font-medium hover:text-[#0066CC]",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-xl my-6 max-w-full h-auto shadow-md border border-slate-200",
        },
      }),
    ],
    content: content || "<p>Write your blog post content here...</p>",
    editorProps: {
      attributes: {
        class:
          "prose prose-slate max-w-none focus:outline-none min-h-[350px] p-6 text-slate-800 leading-relaxed text-base",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setRawHtml(html);
      if (onChange) {
        onChange(html);
      }
    },
  });

  useEffect(() => {
    if (content !== undefined) {
      setRawHtml(content);
      if (editor && editor.getHTML() !== content) {
        editor.commands.setContent(content);
      }
    }
  }, [content, editor]);

  const handleRawHtmlChange = (newHtml) => {
    setRawHtml(newHtml);
    if (onChange) {
      onChange(newHtml);
    }
  };

  const toggleMode = () => {
    if (isHtmlMode) {
      // Switching from HTML view to Visual view
      if (editor) {
        editor.commands.setContent(rawHtml);
      }
    }
    setIsHtmlMode(!isHtmlMode);
  };

  if (!editor) {
    return <div className="h-64 bg-slate-50 animate-pulse rounded-xl" />;
  }

  const setLink = () => {
    const url = window.prompt("URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  const addImage = () => {
    const url = window.prompt("Image URL:");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  return (
    <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-sm">
      {/* Editor Toolbar */}
      <div className="bg-slate-50 border-b border-slate-200 p-2.5 flex flex-wrap items-center justify-between gap-2">
        {!isHtmlMode ? (
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors ${
                editor.isActive("bold") ? "bg-slate-200 font-bold text-[#0089FF]" : ""
              }`}
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors ${
                editor.isActive("italic") ? "bg-slate-200 font-bold text-[#0089FF]" : ""
              }`}
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </button>

            <div className="w-px h-5 bg-slate-300 mx-1" />

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={`p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors ${
                editor.isActive("heading", { level: 2 }) ? "bg-slate-200 font-bold text-[#0089FF]" : ""
              }`}
              title="Heading 2"
            >
              <Heading2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              className={`p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors ${
                editor.isActive("heading", { level: 3 }) ? "bg-slate-200 font-bold text-[#0089FF]" : ""
              }`}
              title="Heading 3"
            >
              <Heading3 className="w-4 h-4" />
            </button>

            <div className="w-px h-5 bg-slate-300 mx-1" />

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors ${
                editor.isActive("bulletList") ? "bg-slate-200 text-[#0089FF]" : ""
              }`}
              title="Bullet List"
            >
              <List className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={`p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors ${
                editor.isActive("orderedList") ? "bg-slate-200 text-[#0089FF]" : ""
              }`}
              title="Numbered List"
            >
              <ListOrdered className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={`p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors ${
                editor.isActive("blockquote") ? "bg-slate-200 text-[#0089FF]" : ""
              }`}
              title="Quote"
            >
              <Quote className="w-4 h-4" />
            </button>

            <div className="w-px h-5 bg-slate-300 mx-1" />

            <button
              type="button"
              onClick={setLink}
              className={`p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors ${
                editor.isActive("link") ? "bg-slate-200 text-[#0089FF]" : ""
              }`}
              title="Add Link"
            >
              <LinkIcon className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={addImage}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors"
              title="Add Image"
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            <div className="w-px h-5 bg-slate-300 mx-1" />

            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors disabled:opacity-30"
              title="Undo"
            >
              <Undo className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 transition-colors disabled:opacity-30"
              title="Redo"
            >
              <Redo className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider px-2">
            HTML Source Code Editor
          </span>
        )}

        {/* HTML / Visual Toggle Button */}
        <button
          type="button"
          onClick={toggleMode}
          className="px-3 py-1.5 rounded-xl bg-slate-200/80 hover:bg-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors ml-auto"
        >
          {isHtmlMode ? (
            <>
              <Eye className="w-3.5 h-3.5 text-[#0089FF]" />
              <span>Visual View</span>
            </>
          ) : (
            <>
              <Code className="w-3.5 h-3.5 text-[#0089FF]" />
              <span>HTML Source Code</span>
            </>
          )}
        </button>
      </div>

      {/* Editor Content Area */}
      {isHtmlMode ? (
        <textarea
          value={rawHtml}
          onChange={(e) => handleRawHtmlChange(e.target.value)}
          className="w-full min-h-[400px] p-6 text-sm font-mono bg-slate-900 text-slate-100 focus:outline-none leading-relaxed"
          placeholder="<h1>Write HTML source code...</h1>"
        />
      ) : (
        <EditorContent editor={editor} />
      )}
    </div>
  );
}
