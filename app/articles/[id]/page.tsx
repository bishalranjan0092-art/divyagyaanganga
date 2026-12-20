export const revalidate = 600;

import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

interface Article {
  id: string;
  titleHi?: string;
  titleEn?: string;
  catHi?: string;
  catEn?: string;
  cover?: string;
  bodyHi?: string;
  bodyEn?: string;
  contentHi?: string;
  contentEn?: string;
  shloka?: string;
  faqsHi?: { q: string; a: string }[];
  faqsEn?: { q: string; a: string }[];
  createdAt?: unknown;
}

async function getArticle(id: string): Promise<Article | null> {
  try {
    const snap = await getDoc(doc(db, "articles", id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Article, "id">) };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { lang } = await searchParams;
  const isEn = lang === "en";
  const art = await getArticle(id);
  if (!art) {
    return { title: "Article Not Found | Divya Gyaan Ganga" };
  }
  const title = isEn
    ? art.titleEn || art.titleHi || "Divya Gyaan Ganga"
    : art.titleHi || art.titleEn || "Divya Gyaan Ganga";
  const rawBody = isEn
    ? art.bodyEn || art.contentEn || art.bodyHi || art.contentHi || ""
    : art.bodyHi || art.contentHi || art.bodyEn || art.contentEn || "";
  const description = rawBody.replace(/[#*]+/g, "").replace(/\n+/g, " ").slice(0, 155);

  return {
    title: `${title} | Divya Gyaan Ganga`,
    description,
    openGraph: {
      title,
      description,
      images: art.cover ? [art.cover] : [],
      type: "article",
    },
  };
}

function renderInlineFormatting(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-[#160E0C]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={i} className="italic text-[#2B201A]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

function renderFormattedBody(text: string) {
  const lines = text.split("\n");
  return lines.map((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) return <div key={idx} className="h-3" />;

    if (line.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="text-xl sm:text-2xl font-serif font-bold text-[#160E0C] mt-7 mb-2"
        >
          {renderInlineFormatting(line.replace(/^###\s+/, ""))}
        </h3>
      );
    }

    if (line.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="text-2xl sm:text-3xl font-serif font-bold text-[#160E0C] mt-9 mb-3 pb-2 border-b border-[#C28E36]/40"
        >
          {renderInlineFormatting(line.replace(/^##\s+/, ""))}
        </h2>
      );
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      return (
        <li
          key={idx}
          className="ml-5 list-disc text-[#3A2D25] leading-relaxed mb-1.5"
        >
          {renderInlineFormatting(line.replace(/^[-*]\s+/, ""))}
        </li>
      );
    }

    return (
      <p key={idx} className="text-[#3A2D25] leading-relaxed text-base sm:text-[17px] mb-3">
        {renderInlineFormatting(line)}
      </p>
    );
  });
}

export default async function ArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { id } = await params;
  const { lang } = await searchParams;
  const isEn = lang === "en";

  const art = await getArticle(id);
  if (!art) notFound();

  const title = isEn
    ? art.titleEn || art.titleHi || "Article"
    : art.titleHi || art.titleEn || "लेख";
  const category = isEn
    ? art.catEn || art.catHi || "Sanatan Wisdom"
    : art.catHi || art.catEn || "सनातन ज्ञान";
  const body = isEn
    ? art.bodyEn || art.contentEn || art.bodyHi || art.contentHi || ""
    : art.bodyHi || art.contentHi || art.bodyEn || art.contentEn || "";
  const faqs = isEn ? art.faqsEn || art.faqsHi || [] : art.faqsHi || art.faqsEn || [];

  return (
    <main className="min-h-screen bg-[#FAF6EE] text-[#160E0C]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur border-b border-[#C28E36]/35 px-6 py-3.5">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#160E0C] hover:text-[#C84B1C] transition"
          >
            ← {isEn ? "Back to Divya Gyaan Ganga" : "दिव्य ज्ञान गंगा पर वापस जाएं"}
          </Link>

          <div className="inline-flex items-center rounded-full bg-[#160E0C] p-1 border border-[#C28E36]/50">
            <Link
              href={`/articles/${id}?lang=hi`}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                !isEn ? "bg-[#C84B1C] text-white" : "text-[#E8DFD1] hover:text-white"
              }`}
            >
              हिंदी
            </Link>
            <Link
              href={`/articles/${id}?lang=en`}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                isEn ? "bg-[#C84B1C] text-white" : "text-[#E8DFD1] hover:text-white"
              }`}
            >
              English
            </Link>
          </div>
        </div>
      </header>

      {/* Article Content */}
      <article className="max-w-4xl mx-auto px-6 py-10 sm:py-14">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#160E0C] text-[#F3D599] text-xs font-bold tracking-wider uppercase border border-[#C28E36]/50">
          {category}
        </span>

        <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#160E0C] mt-4 leading-tight">
          {title}
        </h1>

        {art.shloka && (
          <blockquote className="mt-5 p-4 rounded-xl bg-[#F4ECDC] border-l-4 border-[#C28E36] text-[#4A3B32] font-serif text-sm sm:text-base italic">
            {art.shloka}
          </blockquote>
        )}

        {art.cover && (
          <div className="mt-7 rounded-2xl overflow-hidden border-2 border-[#C28E36]/40 shadow-lg bg-[#160E0C]">
            <img
              src={art.cover}
              alt={title}
              className="w-full max-h-[460px] object-cover"
            />
          </div>
        )}

        <div className="mt-10 bg-white rounded-2xl p-6 sm:p-10 border border-[#C28E36]/30 shadow-sm">
          {renderFormattedBody(body)}
        </div>

        {/* FAQs */}
        {faqs.length > 0 && (
          <section className="mt-10 bg-[#F4ECDC] rounded-2xl p-6 sm:p-8 border border-[#C28E36]/35">
            <h2 className="text-2xl font-serif font-bold text-[#160E0C] mb-4">
              {isEn ? "Frequently Asked Questions" : "अक्सर पूछे जाने वाले प्रश्न"}
            </h2>
            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="bg-white rounded-xl p-4 border border-[#C28E36]/25">
                  <p className="font-bold text-[#160E0C] text-sm sm:text-base">
                    {isEn ? "Q." : "प्र."} {faq.q}
                  </p>
                  <p className="text-[#4A3B32] text-sm mt-1.5 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </article>
    </main>
  );
}
