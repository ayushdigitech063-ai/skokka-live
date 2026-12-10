"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { HeaderNavbar } from "@/components/HeaderNavbar";
import { Footer } from "@/components/Footer";
import { Search, Calendar, Clock, User, ArrowRight, Sparkles, Tag } from "lucide-react";

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  readTime: string;
  featured: boolean;
  publishedAt?: string;
  createdAt: string;
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

export default function BlogListPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const loadBlogs = async () => {
      try {
        const res = await fetch(`${API_BASE}/blogs`);
        const json = await res.json();
        if (json.success) {
          setBlogs(json.data || []);
        }
      } catch (err) {
        console.error("Error loading blogs:", err);
      } finally {
        setLoading(false);
      }
    };
    loadBlogs();
  }, []);

  const categories = ["All", ...Array.from(new Set(blogs.map((b) => b.category || "General")))];

  const filtered = blogs.filter((b) => {
    const matchCat = selectedCategory === "All" || b.category === selectedCategory;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      b.title.toLowerCase().includes(q) ||
      (b.excerpt || "").toLowerCase().includes(q) ||
      (b.tags || []).some((t) => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  const featuredBlog = filtered.find((b) => b.featured) || filtered[0];
  const restBlogs = featuredBlog ? filtered.filter((b) => b._id !== featuredBlog._id) : filtered;

  return (
    <div className="min-h-screen bg-[#030614] text-slate-100 flex flex-col">
      <HeaderNavbar />

      <main className="flex-1">
        {/* Hero Header */}
        <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-[#0b1026] via-[#070b1a] to-[#030614] pt-28 sm:pt-36 pb-14 sm:pb-20">
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[600px] rounded-full bg-rose-600/15 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-rose-400 bg-rose-500/10 px-4 py-1.5 rounded-full border border-rose-500/20">
              <Sparkles className="h-3.5 w-3.5" />
              Editorial &amp; Guides
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white mt-4 tracking-tight">
              MyCityQueen Blog
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto mt-3">
              Explore city guides, nightlife tips, VIP companion etiquette, and latest updates.
            </p>

            {/* Search */}
            <div className="max-w-xl mx-auto mt-8 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles, topics, or tags..."
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-900/80 border border-slate-700/80 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/25"
                      : "bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 bg-slate-900/40 border border-slate-800 rounded-3xl">
              <p className="text-lg font-bold text-slate-300">No blog posts found</p>
              <p className="text-sm text-slate-500 mt-1">
                Check back soon for new articles and guides.
              </p>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Featured Post */}
              {featuredBlog && (
                <Link
                  href={`/blog/${featuredBlog.slug}`}
                  className="group grid grid-cols-1 lg:grid-cols-2 gap-6 bg-slate-900/60 border border-slate-800 hover:border-rose-500/40 rounded-3xl overflow-hidden transition shadow-xl"
                >
                  <div className="relative h-64 lg:h-auto min-h-[280px] bg-slate-950 overflow-hidden">
                    {featuredBlog.coverImage ? (
                      <img
                        src={featuredBlog.coverImage}
                        alt={featuredBlog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-rose-950/40 to-slate-900 flex items-center justify-center text-slate-600 font-bold">
                        MyCityQueen
                      </div>
                    )}
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-rose-500 text-white">
                      {featuredBlog.category}
                    </span>
                  </div>
                  <div className="p-6 sm:p-10 flex flex-col justify-center">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mb-3">
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5 text-rose-400" />
                        {featuredBlog.author}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-rose-400" />
                        {new Date(featuredBlog.publishedAt || featuredBlog.createdAt).toLocaleDateString()}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-rose-400" />
                        {featuredBlog.readTime}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-white group-hover:text-rose-400 transition leading-tight">
                      {featuredBlog.title}
                    </h2>
                    <p className="text-slate-400 text-sm mt-3 line-clamp-3">
                      {featuredBlog.excerpt}
                    </p>
                    <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-rose-400">
                      Read Full Article
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                </Link>
              )}

              {/* Grid of remaining posts */}
              {restBlogs.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {restBlogs.map((blog) => (
                    <Link
                      key={blog._id}
                      href={`/blog/${blog.slug}`}
                      className="group flex flex-col bg-slate-900/60 border border-slate-800 hover:border-rose-500/40 rounded-2xl overflow-hidden transition"
                    >
                      <div className="relative h-48 bg-slate-950 overflow-hidden">
                        {blog.coverImage ? (
                          <img
                            src={blog.coverImage}
                            alt={blog.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-950 flex items-center justify-center text-slate-600 text-xs font-bold">
                            MyCityQueen
                          </div>
                        )}
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-950/80 text-rose-400 border border-rose-500/30">
                          {blog.category}
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center gap-3 text-[11px] text-slate-400 mb-2">
                          <span>{new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{blog.readTime}</span>
                        </div>
                        <h3 className="text-lg font-bold text-white group-hover:text-rose-400 transition line-clamp-2">
                          {blog.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-2 line-clamp-3 flex-1">
                          {blog.excerpt}
                        </p>
                        {blog.tags && blog.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-slate-800/80">
                            {blog.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300"
                              >
                                <Tag className="h-2.5 w-2.5 text-rose-400" />
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
