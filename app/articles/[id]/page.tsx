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
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const art = await getArticle(id);
  if (!art) {
    return { title: "Article Not Found | Divya Gyaan Ganga" };
  }
  const title = art.titleHi || art.titleEn || "Divya Gyaan Ganga";
  const rawBody = art.bodyHi || art.contentHi || art.bodyEn || art.contentEn || "";
  const description = rawBody.replace(/\n+/g, " ").slice(0, 155);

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

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const art = await getArticle(id);

  if (!art) notFound();

  const title = art.titleHi || art.titleEn || "";
  const category = art.catHi || art.catEn || "सनातन ज्ञान";
  const body = art.bodyHi || art.contentHi || art.bodyEn || art.contentEn || "";
  const paragraphs = body.split("\n").filter((line) => line.trim() !== "");

  return (
    <main className="min-h-screen bg-[#FAF6EE] text-[#1E1714] pb-20">
      {/* Top Bar */}
      <div className="bg-[#160E0C] text-[#FAF6EE] py-4 px-6 border-b border-[#C28E36]/40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="text-sm font-semibold text-[#F6DFA4] hover:text-white transition"
          >
            ← मुख्य पृष्ठ पर वापस जाएं
          </Link>
          <span className="text-xs uppercase tracking-wider text-[#C28E36]">
            {category}
          </span>
        </div>
      </div>

      {/* Article Container */}
      <article className="max-w-6xl mx-auto px-5 sm:px-8 mt-10">
        <header className="mb-8">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#C84B1C] bg-[#C84B1C]/10 px-3 py-1 rounded-full mb-4">
            {category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#160E0C] leading-snug mb-6">
            {title}
          </h1>
          {art.cover && (
            <div className="rounded-2xl overflow-hidden border-2 border-[#C28E36]/50 shadow-md">
              <img
                src={art.cover}
                alt={title}
                className="w-full max-h-[460px] object-cover"
              />
            </div>
          )}
        </header>

        {/* Styled Body with Shloka Highlights */}
        <div className="bg-[#FFFDF9] border border-[#C28E36]/35 rounded-2xl p-6 sm:p-10 shadow-sm space-y-5 font-serif text-[17.5px] leading-[1.9]">
          {paragraphs.map((line, i) => {
            const trimmed = line.trim();
            const isShloka =
              trimmed.startsWith('"') ||
              trimmed.startsWith("“") ||
              trimmed.includes("॥");
            const isHeading =
              trimmed.length < 70 &&
              (/^\d+\./.test(trimmed) ||
                [
                  "भूमिका और मुख्य महत्व",
                  "पौराणिक एवं ऐतिहासिक आधार",
                  "निष्कर्ष",
                  "आध्यात्मिक एवं वैज्ञानिक दृष्टिकोण",
                  "यात्रा, दर्शन या साधना मार्गदर्शन",
                ].some((h) => trimmed.includes(h)));

            if (isShloka) {
              return (
                <blockquote
                  key={i}
                  className="bg-[#FAF2E1] border-l-4 border-[#C84B1C] px-5 py-4 rounded-r-xl text-[#160E0C] font-semibold italic my-4"
                >
                  {trimmed}
                </blockquote>
              );
            }

            if (isHeading) {
              return (
                <h2
                  key={i}
                  className="text-xl sm:text-2xl font-bold text-[#8A2F0E] pt-4 border-b border-[#C28E36]/25 pb-2"
                >
                  {trimmed}
                </h2>
              );
            }

            return (
              <p key={i} className="text-[#2B211D]">
                {trimmed}
              </p>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 bg-[#160E0C] text-[#FAF6EE] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 border border-[#C28E36]/50">
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-serif font-bold text-[#F6DFA4]">
              दिव्य ज्ञान गंगा के साथ जुड़ें
            </h3>
            <p className="text-sm text-[#CFC3B4] mt-1">
              शुद्ध हरिद्वार गंगाजल, अभिमंत्रित पूजन सामग्री एवं तीर्थ यात्रा मार्गदर्शन के लिए सीधे संपर्क करें।
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Link
              href="/#shop"
              className="bg-[#C84B1C] hover:bg-[#A93D15] text-white text-sm font-bold px-5 py-2.5 rounded-xl transition whitespace-nowrap"
            >
              पूजन सामग्री देखें
            </Link>
            <a
              href="https://wa.me/919120329548?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87!%20%E0%A4%AE%E0%A5%88%E0%A4%82%E0%A4%A8%E0%A5%87%20%E0%A4%A6%E0%A4%BF%E0%A4%B5%E0%A5%8D%E0%A4%AF%20%E0%A4%9C%E0%A5%8D%E0%A4%9E%E0%A4%BE%E0%A4%A8%20%E0%A4%97%E0%A4%82%E0%A4%97%E0%A4%BE%20%E0%A4%AA%E0%A4%B0%20%E0%A4%B2%E0%A5%87%E0%A4%96%20%E0%A4%AA%E0%A4%A2%E0%A4%BC%E0%A4%BE%E0%A5%A4%20%E0%A4%AE%E0%A5%81%E0%A4%9D%E0%A5%87%20%E0%A4%9C%E0%A4%BE%E0%A4%A8%E0%A4%95%E0%A4%BE%E0%A4%B0%E0%A5%80%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%8F%E0%A5%A4"
              target="_blank"
              rel="noreferrer"
              className="bg-[#25D366] hover:bg-[#1EBE5D] text-[#0B1F12] text-sm font-bold px-5 py-2.5 rounded-xl transition whitespace-nowrap"
            >
              WhatsApp पर जुड़ें →
            </a>
          </div>
        </div>
      </article>
    </main>
  );
}
