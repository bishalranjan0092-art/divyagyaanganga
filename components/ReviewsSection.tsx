"use client";

import { useEffect, useState } from "react";
import { collection, addDoc, getDocs, query, where, orderBy, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface ReviewItem {
  id: string;
  name: string;
  city: string;
  category: string;
  rating: number;
  message: string;
  imageUrl?: string;
  youtubeUrl?: string;
  status: "pending" | "approved";
  createdAt?: unknown;
}

const FALLBACK_REVIEWS: ReviewItem[] = [
  {
    id: "fallback-1",
    name: "राजेश शर्मा",
    city: "लखनऊ",
    category: "गंगाजल एवं रुद्राक्ष",
    rating: 5,
    message:
      "हरिद्वार हर की पौड़ी से मंगाया गया गंगाजल और 5 मुखी रुद्राक्ष माला बिल्कुल शुद्ध और अच्छी पैकिंग में मिली। गृह प्रवेश पूजन में बड़ा आनंद आया।",
    status: "approved",
  },
  {
    id: "fallback-2",
    name: "अनिता वर्मा",
    city: "वाराणसी",
    category: "नियमित पाठक",
    rating: 5,
    message:
      "यहाँ के एकादशी और व्रत से जुड़े लेख बेहद प्रमाणिक और सरल भाषा में होते हैं। मैं रोज़ सुबह श्लोक पढ़ती हूँ।",
    status: "approved",
  },
  {
    id: "fallback-3",
    name: "डॉ. सुरेश तिवारी",
    city: "गोरखपुर",
    category: "परिवार तीर्थ यात्रा",
    rating: 5,
    message:
      "परिवार के साथ ऋषिकेश और हरिद्वार की आध्यात्मिक यात्रा बहुत व्यवस्थित रही। दर्शन से लेकर रुकने तक पूरी टीम का व्यवहार अत्यंत विनम्र था।",
    status: "approved",
  },
];

function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/))([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export default function ReviewsSection({ isEn }: { isEn: boolean }) {
  const [reviews, setReviews] = useState<ReviewItem[]>(FALLBACK_REVIEWS);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    city: "",
    category: "गंगाजल एवं रुद्राक्ष",
    rating: 5,
    message: "",
    imageUrl: "",
    youtubeUrl: "",
  });

  useEffect(() => {
    async function loadApprovedReviews() {
      try {
        const q = query(
          collection(db, "reviews"),
          where("status", "==", "approved"),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        const live: ReviewItem[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ReviewItem, "id">),
        }));
        if (live.length > 0) {
          setReviews(live);
        }
      } catch {
        // Keep fallback reviews if collection/index not ready yet
      }
    }
    loadApprovedReviews();
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");

    if (!file.type.startsWith("image/")) {
      setErrorMsg(
        isEn
          ? "Please select an image file only (JPG, PNG, WebP). For videos, paste a YouTube link."
          : "कृपया केवल फोटो (JPG, PNG, WebP) चुनें। वीडियो के लिए नीचे YouTube लिंक पेस्ट करें।"
      );
      return;
    }

    const maxBytes = 4 * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMsg(
        isEn
          ? "Image is too large (max 4 MB)."
          : "फोटो बहुत बड़ी है (अधिकतम 4 MB)।"
      );
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload-image", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Upload failed");
      }
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
    } catch {
      setErrorMsg(
        isEn ? "Photo upload failed. Please try again." : "फोटो अपलोड नहीं हो सकी। कृपया पुनः प्रयास करें।"
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setErrorMsg(isEn ? "Please enter your name and review." : "कृपया अपना नाम और अनुभव लिखें।");
      return;
    }
    if (form.youtubeUrl.trim() && !getYouTubeId(form.youtubeUrl.trim())) {
      setErrorMsg(
        isEn
          ? "Please paste a valid YouTube or Shorts link."
          : "कृपया सही YouTube या Shorts वीडियो लिंक पेस्ट करें।"
      );
      return;
    }
    setSubmitting(true);
    setErrorMsg("");
    try {
      await addDoc(collection(db, "reviews"), {
        name: form.name.trim(),
        city: form.city.trim() || (isEn ? "India" : "भारत"),
        category: form.category,
        rating: form.rating,
        message: form.message.trim(),
        imageUrl: form.imageUrl.trim(),
        youtubeUrl: form.youtubeUrl.trim(),
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setSubmittedMsg(
        isEn
          ? "Thank you! Your review has been submitted and will appear after admin approval."
          : "धन्यवाद! आपका अनुभव सुरक्षित हो गया है और स्वीकृति (Approval) के बाद लाइव दिखेगा।"
      );
      setForm({
        name: "",
        city: "",
        category: "गंगाजल एवं रुद्राक्ष",
        rating: 5,
        message: "",
        imageUrl: "",
        youtubeUrl: "",
      });
    } catch {
      setErrorMsg(isEn ? "Could not submit review. Please try again." : "समीक्षा सबमिट नहीं हो सकी। पुनः प्रयास करें।");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="text-center mb-10">
        <span className="text-xs font-bold tracking-widest uppercase text-[#C84B1C]">
          {isEn ? "Devotee Experiences" : "श्रद्धालुओं के अनुभव"}
        </span>
        <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#160E0C] mt-2">
          {isEn ? "Words from Our Spiritual Community" : "यात्रियों एवं पाठकों के विचार"}
        </h2>
        <button
          onClick={() => {
            setSubmittedMsg("");
            setErrorMsg("");
            setShowModal(true);
          }}
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#160E0C] text-[#F3D599] text-xs sm:text-sm font-bold border border-[#C28E36] hover:bg-[#2B1B15] transition"
        >
          ✍️ {isEn ? "Share Your Experience (Photo / YouTube)" : "अपना अनुभव साझा करें (फोटो / YouTube)"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((rev) => {
          const ytId = getYouTubeId(rev.youtubeUrl || "");
          return (
            <div
              key={rev.id}
              className="bg-white rounded-2xl p-6 border border-[#C28E36]/35 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="text-[#C28E36] text-sm tracking-tight">
                    {"★".repeat(Math.max(1, Math.min(5, rev.rating || 5)))}
                  </div>
                  <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#F4ECDC] text-[#5C4528]">
                    {rev.category}
                  </span>
                </div>

                {ytId ? (
                  <div className="w-full aspect-video rounded-xl overflow-hidden mb-4 border border-[#C28E36]/25 bg-black">
                    <iframe
                      src={`https://www.youtube.com/embed/${ytId}`}
                      title={rev.name}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : rev.imageUrl ? (
                  <img
                    src={rev.imageUrl}
                    alt={rev.name}
                    className="w-full h-44 object-cover rounded-xl mb-4 border border-[#C28E36]/25"
                  />
                ) : null}

                <p className="text-[#3A2D25] italic text-sm leading-relaxed">
                  “{rev.message}”
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#C28E36]/25 flex items-center justify-between text-xs font-bold">
                <span className="text-[#160E0C]">{rev.name}</span>
                <span className="text-[#C84B1C]">{rev.city}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF6EE] rounded-2xl max-w-lg w-full p-6 border-2 border-[#C28E36] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-serif font-bold text-[#160E0C]">
                {isEn ? "Share Your Review" : "अपना अनुभव साझा करें"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-sm font-bold text-[#5C4528] hover:text-[#160E0C]"
              >
                ✕
              </button>
            </div>

            {submittedMsg ? (
              <div className="p-4 rounded-xl bg-green-50 border border-green-300 text-green-800 text-sm">
                {submittedMsg}
                <button
                  onClick={() => setShowModal(false)}
                  className="block mt-4 w-full py-2 rounded-xl bg-[#160E0C] text-[#F3D599] font-bold"
                >
                  {isEn ? "Close" : "बंद करें"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder={isEn ? "Your Name *" : "आपका नाम *"}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C28E36]/40 text-sm"
                  />
                  <input
                    type="text"
                    placeholder={isEn ? "City (e.g. Gorakhpur)" : "शहर (जैसे: गोरखपुर)"}
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C28E36]/40 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C28E36]/40 text-sm"
                  >
                    <option value="गंगाजल एवं रुद्राक्ष">गंगाजल एवं रुद्राक्ष</option>
                    <option value="परिवार तीर्थ यात्रा">परिवार तीर्थ यात्रा</option>
                    <option value="योग एवं साधना">योग एवं साधना</option>
                    <option value="नियमित पाठक">नियमित पाठक</option>
                  </select>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C28E36]/40 text-sm"
                  >
                    <option value={5}>★★★★★ (5 Stars)</option>
                    <option value={4}>★★★★ (4 Stars)</option>
                    <option value={3}>★★★ (3 Stars)</option>
                  </select>
                </div>

                <textarea
                  rows={4}
                  required
                  placeholder={isEn ? "Write your honest experience..." : "अपना अनुभव यहाँ लिखें..."}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C28E36]/40 text-sm"
                />

                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-[#5C4528]">
                    {isEn ? "Upload Photo (optional, max 4 MB)" : "फोटो अपलोड करें (वैकल्पिक, अधिकतम 4 MB)"}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="w-full text-xs"
                  />
                  {uploading && (
                    <p className="text-xs text-[#C84B1C] font-semibold">
                      {isEn ? "Uploading photo..." : "फोटो अपलोड हो रही है..."}
                    </p>
                  )}
                  {form.imageUrl && (
                    <p className="text-xs text-green-700 font-semibold">
                      {isEn ? "✓ Photo uploaded!" : "✓ फोटो अपलोड हो गई!"}
                    </p>
                  )}

                  <label className="block text-xs font-bold text-[#5C4528] pt-1">
                    {isEn ? "YouTube Video / Shorts Link (optional)" : "YouTube वीडियो / Shorts लिंक (वैकल्पिक)"}
                  </label>
                  <input
                    type="url"
                    placeholder="https://youtu.be/... ya https://youtube.com/shorts/..."
                    value={form.youtubeUrl}
                    onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#C28E36]/40 text-xs"
                  />
                </div>

                {errorMsg && <p className="text-xs text-red-600 font-semibold">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="w-full py-3 rounded-xl bg-[#C84B1C] text-white font-bold text-sm hover:bg-[#A63B14] transition disabled:opacity-60"
                >
                  {submitting
                    ? isEn ? "Submitting..." : "भेजा जा रहा है..."
                    : isEn ? "Submit Review" : "अनुभव सबमिट करें"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
