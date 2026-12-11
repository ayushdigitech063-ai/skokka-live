import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeaderNavbar } from "@/components/HeaderNavbar";
import { Footer } from "@/components/Footer";
import { ArrowLeft, Calendar, Clock, User, Tag } from "lucide-react";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

async function getBlog(slug: string) {
  try {
    const res = await fetch(`${API_BASE}/blogs/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) {
    return { title: "Blog Not Found | MyCityQueen" };
  }
  const title = blog.seoTitle || blog.title;
  const description = blog.seoDescription || blog.excerpt || "";
  const image = blog.ogImage || blog.coverImage || "";

  return {
    title: `${title} | MyCityQueen`,
    description,
    keywords: blog.seoKeywords || undefined,
    alternates: blog.canonicalUrl ? { canonical: blog.canonicalUrl } : undefined,
    openGraph: {
      title,
      description,
      type: "article",
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#030614] text-slate-100 flex flex-col">
      <HeaderNavbar />

      <main className="flex-1 pt-28 sm:pt-36 pb-16">
        <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-rose-400 bg-slate-900/80 border border-slate-800 px-3.5 py-2 rounded-full transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to All Blogs
            </Link>
            <span className="text-xs text-slate-500 hidden sm:inline">
              MyCityQueen Editorial
            </span>
          </div>

          {/* Category & Meta */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-rose-500/15 text-rose-400 border border-rose-500/30">
              {blog.category || "General"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <User className="h-3.5 w-3.5 text-rose-400" />
              {blog.author || "Admin"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-rose-400" />
              {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5 text-rose-400" />
              {blog.readTime || "3 min read"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            {blog.title}
          </h1>

          {blog.excerpt && (
            <p className="text-base sm:text-lg text-slate-400 mt-4 leading-relaxed">
              {blog.excerpt}
            </p>
          )}

          {/* Cover Image */}
          {blog.coverImage && (
            <div className="mt-8 rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
              <img
                src={blog.coverImage}
                alt={blog.title}
                className="w-full max-h-[480px] object-cover"
              />
            </div>
          )}

          {/* Rich Content */}
          <div className="mt-10 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-10 shadow-xl">
            <div
              className="blog-content"
              dangerouslySetInnerHTML={{ __html: blog.content || "" }}
            />
          </div>

          {/* FAQs */}
          {Array.isArray(blog.faqs) &&
            blog.faqs.some((f: { question?: string; answer?: string }) => f.question?.trim() || f.answer?.trim()) && (
              <section className="mt-12 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-10 shadow-xl">
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-6 pb-3 border-b border-slate-800">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-4">
                  {blog.faqs
                    .filter((f: { question?: string; answer?: string }) => f.question?.trim() || f.answer?.trim())
                    .map((faq: { question: string; answer: string }, idx: number) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"
                      >
                        <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                          {faq.question}
                        </h3>
                        <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    ))}
                </div>
              </section>
            )}

          {/* Tags */}
          {Array.isArray(blog.tags) && blog.tags.length > 0 && (
            <div className="mt-12 pt-6 border-t border-slate-800 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-400 mr-1">Tags:</span>
              {blog.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800"
                >
                  <Tag className="h-3 w-3 text-rose-400" />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Bottom CTA */}
          <div className="mt-12 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#0a0f25] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-white">
                Explore Verified Companions Across India
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Browse 100% verified independent profiles in your city.
              </p>
            </div>
            <Link
              href="/cities"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 text-white text-xs font-bold shadow-lg shadow-rose-500/25 hover:brightness-110 transition shrink-0"
            >
              Browse Cities
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
