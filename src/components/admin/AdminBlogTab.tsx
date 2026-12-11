"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Plus,
  Edit3,
  Trash2,
  Search,
  Globe,
  X,
  Star,
  Eye,
  CheckCircle2,
  Loader2,
  ExternalLink,
  UploadCloud,
} from "lucide-react";
import { RichContentEditor } from "./RichContentEditor";

export interface BlogItem {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  readTime: string;
  publishedAt?: string;
  status: "published" | "draft";
  featured: boolean;
  views: number;
  faqs?: { question: string; answer: string }[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImage: string;
  canonicalUrl: string;
  createdAt: string;
  updatedAt: string;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const emptyForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  category: "General",
  tags: "",
  author: "Admin",
  readTime: "3 min read",
  publishedAt: new Date().toISOString().slice(0, 10),
  status: "published" as "published" | "draft",
  featured: false,
  faqs: [] as { question: string; answer: string }[],
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
  ogImage: "",
  canonicalUrl: "",
};

export default function AdminBlogTab() {
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<"content" | "seo">("content");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/blogs?all=true`);
      const json = await res.json();
      if (json.success) {
        setBlogs(json.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setSlugTouched(false);
    setModalTab("content");
    setErrorMsg("");
    setModalOpen(true);
  };

  const openEditModal = (blog: BlogItem, tab: "content" | "seo" = "content") => {
    setEditingId(blog._id);
    setForm({
      title: blog.title || "",
      slug: blog.slug || "",
      excerpt: blog.excerpt || "",
      content: blog.content || "",
      coverImage: blog.coverImage || "",
      category: blog.category || "General",
      tags: Array.isArray(blog.tags) ? blog.tags.join(", ") : "",
      author: blog.author || "Admin",
      readTime: blog.readTime || "3 min read",
      publishedAt: (blog.publishedAt || blog.createdAt || new Date().toISOString()).slice(0, 10),
      status: blog.status || "published",
      featured: Boolean(blog.featured),
      faqs: Array.isArray(blog.faqs)
        ? blog.faqs.map((f) => ({ question: f.question || "", answer: f.answer || "" }))
        : [],
      seoTitle: blog.seoTitle || "",
      seoDescription: blog.seoDescription || "",
      seoKeywords: blog.seoKeywords || "",
      ogImage: blog.ogImage || "",
      canonicalUrl: blog.canonicalUrl || "",
    });
    setSlugTouched(true);
    setModalTab(tab);
    setErrorMsg("");
    setModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setForm((prev) => ({
      ...prev,
      title: val,
      slug: slugTouched ? prev.slug : slugify(val),
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
      const res = await fetch(`${API_BASE}/blogs/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, data: dataUrl }),
      });
      const json = await res.json();
      if (json.success && json.url) {
        const fullUrl = json.url.startsWith("http") ? json.url : `${API_BASE}${json.url}`;
        setForm((p) => ({ ...p, coverImage: fullUrl }));
      } else {
        setErrorMsg(json.message || "Image upload failed");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setErrorMsg("Blog title is required.");
      return;
    }
    setSaving(true);
    setErrorMsg("");
    try {
      const url = editingId ? `${API_BASE}/blogs/${editingId}` : `${API_BASE}/blogs`;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Failed to save blog");
        return;
      }
      setModalOpen(false);
      await fetchBlogs();
    } catch (err: any) {
      setErrorMsg(err.message || "Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete blog "${title}"? This action cannot be undone.`)) return;
    try {
      const res = await fetch(`${API_BASE}/blogs/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setBlogs((prev) => prev.filter((b) => b._id !== id));
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const filtered = blogs.filter((b) => {
    const q = search.toLowerCase();
    return (
      b.title.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-rose-400" />
            Blog Management
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Create, edit, manage SEO, and publish blog articles for the frontend.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white text-sm font-bold shadow-lg shadow-rose-500/25 hover:brightness-110 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Blog
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search blogs by title, category, or slug..."
          className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900/70 border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500/60"
        />
      </div>

      {/* Blog List */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
            <Loader2 className="h-5 w-5 animate-spin text-rose-400" />
            Loading blogs...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 px-4">
            <FileText className="h-10 w-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-300 font-semibold">No blogs found</p>
            <p className="text-xs text-slate-500 mt-1">
              Click &quot;Add Blog&quot; to publish your first article.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-950/50">
                  <th className="py-3.5 px-4">Blog</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Views</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {filtered.map((blog) => (
                  <tr key={blog._id} className="hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {blog.coverImage ? (
                          <img
                            src={blog.coverImage}
                            alt={blog.title}
                            className="h-12 w-16 rounded-lg object-cover border border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="h-12 w-16 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                            <FileText className="h-5 w-5 text-slate-500" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white truncate max-w-xs">
                              {blog.title}
                            </span>
                            {blog.featured && (
                              <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400 shrink-0" />
                            )}
                          </div>
                          <div className="text-xs text-slate-400 truncate max-w-xs">
                            /blog/{blog.slug} • {blog.author}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                        {blog.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          blog.status === "published"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {blog.status === "published" && <CheckCircle2 className="h-3 w-3" />}
                        {blog.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <span className="inline-flex items-center gap-1 text-xs">
                        <Eye className="h-3.5 w-3.5 text-slate-400" />
                        {blog.views || 0}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <a
                          href={`/blog/${blog.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          title="View Live"
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                        <button
                          onClick={() => openEditModal(blog, "content")}
                          title="Edit Blog"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 text-xs font-bold border border-blue-500/30 transition cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => openEditModal(blog, "seo")}
                          title="SEO Settings"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 text-violet-400 text-xs font-bold border border-violet-500/30 transition cursor-pointer"
                        >
                          <Globe className="h-3.5 w-3.5" />
                          SEO
                        </button>
                        <button
                          onClick={() => handleDelete(blog._id, blog.title)}
                          title="Delete Blog"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 text-xs font-bold border border-rose-500/30 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit / SEO Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="bg-[#0b1022] border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
              <div>
                <h3 className="text-lg font-black text-white">
                  {editingId ? "Edit Blog & SEO" : "Add New Blog"}
                </h3>
                <p className="text-xs text-slate-400">
                  Configure all blog data, rich content, and search engine optimization.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-slate-800 px-6 bg-slate-900/30">
              <button
                type="button"
                onClick={() => setModalTab("content")}
                className={`px-4 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition cursor-pointer ${
                  modalTab === "content"
                    ? "border-rose-500 text-rose-400"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                Blog Data & Content
              </button>
              <button
                type="button"
                onClick={() => setModalTab("seo")}
                className={`px-4 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                  modalTab === "seo"
                    ? "border-violet-500 text-violet-400"
                    : "border-transparent text-slate-400 hover:text-white"
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                SEO Settings
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              {modalTab === "content" ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Blog Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        placeholder="e.g. Top 10 VIP Escort Etiquette Tips"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setForm((p) => ({ ...p, slug: e.target.value }));
                        }}
                        placeholder="top-10-vip-escort-etiquette-tips"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Category
                      </label>
                      <input
                        type="text"
                        value={form.category}
                        onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                        placeholder="General, City Guide, Lifestyle..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Author
                      </label>
                      <input
                        type="text"
                        value={form.author}
                        onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
                        placeholder="Admin"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Read Time
                      </label>
                      <input
                        type="text"
                        value={form.readTime}
                        onChange={(e) => setForm((p) => ({ ...p, readTime: e.target.value }))}
                        placeholder="3 min read"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Publish Date
                      </label>
                      <input
                        type="date"
                        value={form.publishedAt}
                        onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Cover Image Upload
                      </label>
                      {form.coverImage ? (
                        <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-900 h-28 flex items-center justify-center">
                          <img
                            src={form.coverImage}
                            alt="Cover preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, coverImage: "" }))}
                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-rose-600 transition cursor-pointer"
                            title="Remove image"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-28 rounded-xl border-2 border-dashed border-slate-700 hover:border-rose-500/60 bg-slate-900/60 cursor-pointer transition">
                          {uploading ? (
                            <div className="flex items-center gap-2 text-xs text-rose-400 font-bold">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Uploading...
                            </div>
                          ) : (
                            <>
                              <UploadCloud className="h-6 w-6 text-rose-400 mb-1" />
                              <span className="text-xs font-semibold text-slate-300">
                                Click to upload cover image
                              </span>
                              <span className="text-[10px] text-slate-500">
                                PNG, JPG, WEBP up to 10MB
                              </span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Tags (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={form.tags}
                        onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                        placeholder="vip, mumbai, nightlife, guide"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Status
                      </label>
                      <select
                        value={form.status}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            status: e.target.value as "published" | "draft",
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                    </div>
                    <label className="flex items-center gap-2.5 pt-5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={form.featured}
                        onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                        className="h-4 w-4 accent-rose-500 rounded"
                      />
                      <span className="text-sm font-semibold text-slate-200">
                        Mark as Featured Blog
                      </span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Short Excerpt / Summary
                    </label>
                    <textarea
                      rows={2}
                      value={form.excerpt}
                      onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                      placeholder="Brief summary shown on the blog listing card..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      Full Blog Content
                    </label>
                    <RichContentEditor
                      value={form.content}
                      onChange={(val: string) => setForm((p) => ({ ...p, content: val }))}
                    />
                  </div>

                  {/* FAQs Section */}
                  <div className="pt-4 border-t border-slate-800">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-300">
                          FAQs (Frequently Asked Questions)
                        </label>
                        <p className="text-[11px] text-slate-500">
                          Add questions & answers shown at the bottom of the blog post.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            faqs: [...p.faqs, { question: "", answer: "" }],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30 text-xs font-bold hover:bg-rose-500/25 transition"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add FAQ
                      </button>
                    </div>

                    {form.faqs.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/40 p-4 text-center text-xs text-slate-500">
                        No FAQs added yet. Click &quot;Add FAQ&quot; to create one.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {form.faqs.map((faq, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
                                FAQ #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((p) => ({
                                    ...p,
                                    faqs: p.faqs.filter((_, i) => i !== idx),
                                  }))
                                }
                                className="text-xs text-slate-400 hover:text-rose-400 transition"
                              >
                                Remove
                              </button>
                            </div>
                            <input
                              type="text"
                              value={faq.question}
                              onChange={(e) =>
                                setForm((p) => ({
                                  ...p,
                                  faqs: p.faqs.map((item, i) =>
                                    i === idx ? { ...item, question: e.target.value } : item
                                  ),
                                }))
                              }
                              placeholder="Enter FAQ question..."
                              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-rose-500"
                            />
                            <textarea
                              rows={2}
                              value={faq.answer}
                              onChange={(e) =>
                                setForm((p) => ({
                                  ...p,
                                  faqs: p.faqs.map((item, i) =>
                                    i === idx ? { ...item, answer: e.target.value } : item
                                  ),
                                }))
                              }
                              placeholder="Enter FAQ answer..."
                              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-rose-500"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      SEO Meta Title
                    </label>
                    <input
                      type="text"
                      value={form.seoTitle}
                      onChange={(e) => setForm((p) => ({ ...p, seoTitle: e.target.value }))}
                      placeholder={form.title || "SEO Title (60 chars recommended)"}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      SEO Meta Description
                    </label>
                    <textarea
                      rows={3}
                      value={form.seoDescription}
                      onChange={(e) => setForm((p) => ({ ...p, seoDescription: e.target.value }))}
                      placeholder={form.excerpt || "Meta description (150-160 chars recommended)"}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      SEO Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={form.seoKeywords}
                      onChange={(e) => setForm((p) => ({ ...p, seoKeywords: e.target.value }))}
                      placeholder="escort guide, mumbai escorts, vip companions"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        OG Image URL
                      </label>
                      <input
                        type="text"
                        value={form.ogImage}
                        onChange={(e) => setForm((p) => ({ ...p, ogImage: e.target.value }))}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1.5">
                        Canonical URL
                      </label>
                      <input
                        type="text"
                        value={form.canonicalUrl}
                        onChange={(e) => setForm((p) => ({ ...p, canonicalUrl: e.target.value }))}
                        placeholder="https://mycityqueen.com/blog/..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-violet-500"
                      />
                    </div>
                  </div>

                  {/* Google Search Preview */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Google Search Preview
                    </div>
                    <div className="text-xs text-emerald-400 truncate">
                      {form.canonicalUrl || `https://mycityqueen.com/blog/${form.slug || "your-slug"}`}
                    </div>
                    <div className="text-base font-semibold text-blue-400 truncate">
                      {form.seoTitle || form.title || "Your Blog Title"}
                    </div>
                    <div className="text-xs text-slate-400 line-clamp-2">
                      {form.seoDescription || form.excerpt || "Your blog meta description will appear here..."}
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-bold hover:bg-slate-700 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white text-sm font-bold shadow-lg shadow-rose-500/25 hover:brightness-110 disabled:opacity-50 transition cursor-pointer"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingId ? "Save Changes" : "Publish Blog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
