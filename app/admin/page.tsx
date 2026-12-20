"use client";

import { useEffect, useState } from "react";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, User } from "firebase/auth";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  addDoc,
  serverTimestamp,
  orderBy,
  query,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import {
  CheckCircle,
  Trash2,
  LogOut,
  PlusCircle,
  FileText,
  Image as ImageIcon,
  Edit3,
  ExternalLink,
  Compass,
  ShieldCheck,
} from "lucide-react";

interface Article {
  id: string;
  catHi: string;
  catEn: string;
  titleHi: string;
  titleEn: string;
  shloka: string;
  cover: string;
  bodyHi: string;
  bodyEn: string;
  interest: string;
  status: "draft" | "published";
  createdAt?: unknown;
}

interface TourItem {
  id: string;
  durHi: string;
  durEn: string;
  titleHi: string;
  titleEn: string;
  img: string;
  descHi: string;
  descEn: string;
  ptsHi: string;
  ptsEn: string;
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("bishal.ranjan092@gmail.com");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [sectionTab, setSectionTab] = useState<"articles" | "tours" | "reviews">("articles");
  const [articleStatusTab, setArticleStatusTab] = useState<"draft" | "published">("published");

  const [articles, setArticles] = useState<Article[]>([]);
  const [tours, setTours] = useState<TourItem[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewFilter, setReviewFilter] = useState<"pending" | "approved">("pending");

  async function loadReviews() {
    try {
      const snap = await getDocs(collection(db, "reviews"));
      const items = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as any) }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setReviews(items);
    } catch (e) {
      console.error("Failed to load reviews:", e);
    }
  }

  async function handleReviewStatus(id: string, status: "approved" | "pending") {
    try {
      await updateDoc(doc(db, "reviews", id), { status });
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      setToast(status === "approved" ? "Review approved & live!" : "Review moved to pending.");
    } catch (e) {
      console.error(e);
      setToast("Error updating review status.");
    }
  }

  async function handleDeleteReview(id: string) {
    if (!confirm("Delete this review permanently?")) return;
    try {
      await deleteDoc(doc(db, "reviews", id));
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setToast("Review deleted.");
    } catch (e) {
      console.error(e);
      setToast("Error deleting review.");
    }
  }

  useEffect(() => {
    if (user) loadReviews();
  }, [user]);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const [newPost, setNewPost] = useState({
    catHi: "तीर्थ परिचय • 5 मिनट पाठ",
    catEn: "PILGRIMAGE GUIDE • 5 MIN READ",
    titleHi: "",
    titleEn: "",
    shloka: "॥ असतो मा सद्गमय • तमसो मा ज्योतिर्गमय ॥",
    cover: "/images/hero-ganga-aarti.webp",
    bodyHi: "",
    bodyEn: "",
    interest: "Haridwar - Rishikesh Spiritual Tour",
    status: "published" as "draft" | "published",
  });

  const [newTour, setNewTour] = useState({
    durHi: "5 दिन / 4 रात • हिमालय व गंगा",
    durEn: "5 DAYS / 4 NIGHTS • HIMALAYAN GANGA",
    titleHi: "",
    titleEn: "",
    img: "/images/tour-haridwar.webp",
    descHi: "",
    descEn: "",
    ptsHi: "अंग्रेजी एवं हिंदी आध्यात्मिक गाइड, सात्विक भोजन व होटल, विशेष मंदिर दर्शन",
    ptsEn: "Bilingual Spiritual Host, Verified Hotels & Sattvic Meals, Guided Temple Darshan",
  });

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (u) {
        fetchAllData();
      }
    });
    return () => unsub();
  }, []);

  async function fetchAllData() {
    try {
      const artSnap = await getDocs(query(collection(db, "articles"), orderBy("createdAt", "desc")));
      setArticles(artSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Article, "id">) })));
    } catch {
      const artSnap = await getDocs(collection(db, "articles"));
      setArticles(artSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Article, "id">) })));
    }

    try {
      const tourSnap = await getDocs(query(collection(db, "tours"), orderBy("createdAt", "desc")));
      setTours(tourSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TourItem, "id">) })));
    } catch {
      const tourSnap = await getDocs(collection(db, "tours"));
      setTours(tourSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TourItem, "id">) })));
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    }
  }

  async function handleImageUpload(file: File | undefined, target: "newArt" | "editArt" | "newTour") {
    if (!file || !auth.currentUser) return;
    setUploadingTarget(target);
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const maxW = 1400;
          const scale = img.width > maxW ? maxW / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Compression failed"))), "image/webp", 0.85);
        };
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
      });

      const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9-_]/g, "-");
      const formData = new FormData();
      formData.append("file", blob, `${cleanName}.webp`);
      const uploadRes = await fetch("/api/upload-image", {
        method: "POST",
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.url) {
        throw new Error(uploadData.error || "GitHub image upload failed");
      }
      const url = uploadData.url;

      if (target === "newArt") setNewPost((p) => ({ ...p, cover: url }));
      if (target === "editArt") setEditingArticle((p) => (p ? { ...p, cover: url } : null));
      if (target === "newTour") setNewTour((p) => ({ ...p, img: url }));
      showToast("✓ इमेज WebP में अपलोड हो गई!");
    } catch (err) {
      alert("इमेज अपलोड त्रुटि: " + (err instanceof Error ? err.message : "Error"));
    } finally {
      setUploadingTarget(null);
    }
  }

  async function handleCreateArticle(e: React.FormEvent, status: "draft" | "published") {
    e.preventDefault();
    if (!newPost.titleHi.trim() || !newPost.bodyHi.trim()) {
      alert("कृपया हिंदी शीर्षक और लेख अवश्य भरें।");
      return;
    }
    try {
      await addDoc(collection(db, "articles"), {
        ...newPost,
        titleEn: newPost.titleEn.trim() || newPost.titleHi.trim(),
        bodyEn: newPost.bodyEn.trim() || newPost.bodyHi.trim(),
        status,
        createdAt: serverTimestamp(),
      });
      setNewPost({
        catHi: "तीर्थ परिचय • 5 मिनट पाठ",
        catEn: "PILGRIMAGE GUIDE • 5 MIN READ",
        titleHi: "",
        titleEn: "",
        shloka: "॥ असतो मा सद्गमय • तमसो मा ज्योतिर्गमय ॥",
        cover: "/images/hero-ganga-aarti.webp",
        bodyHi: "",
        bodyEn: "",
        interest: "Haridwar - Rishikesh Spiritual Tour",
        status: "published",
      });
      await fetchAllData();
      setArticleStatusTab(status);
      showToast(status === "published" ? "✓ लेख लाइव प्रकाशित हो गया!" : "✓ लेख Draft में सुरक्षित हो गया!");
    } catch (err) {
      alert("Save error: " + (err instanceof Error ? err.message : "Error"));
    }
  }

  async function handleUpdateArticle(e: React.FormEvent) {
    e.preventDefault();
    if (!editingArticle) return;
    const { id, ...rest } = editingArticle;
    await updateDoc(doc(db, "articles", id), rest);
    setEditingArticle(null);
    await fetchAllData();
    showToast("✓ लेख अपडेट हो गया!");
  }

  async function togglePublishStatus(art: Article) {
    const nextStatus = art.status === "published" ? "draft" : "published";
    await updateDoc(doc(db, "articles", art.id), { status: nextStatus });
    await fetchAllData();
    showToast(nextStatus === "published" ? "✓ लेख प्रकाशित हो गया!" : "लेख Draft में भेजा गया");
  }

  async function handleDeleteArticle(id: string) {
    if (!confirm("क्या आप वाकई इस लेख को हटाना चाहते हैं?")) return;
    await deleteDoc(doc(db, "articles", id));
    await fetchAllData();
    showToast("लेख हटा दिया गया");
  }

  async function handleCreateTour(e: React.FormEvent) {
    e.preventDefault();
    await addDoc(collection(db, "tours"), {
      ...newTour,
      titleEn: newTour.titleEn.trim() || newTour.titleHi.trim(),
      descEn: newTour.descEn.trim() || newTour.descHi.trim(),
      createdAt: serverTimestamp(),
    });
    setNewTour({
      durHi: "5 दिन / 4 रात • हिमालय व गंगा",
      durEn: "5 DAYS / 4 NIGHTS • HIMALAYAN GANGA",
      titleHi: "",
      titleEn: "",
      img: "/images/tour-haridwar.webp",
      descHi: "",
      descEn: "",
      ptsHi: "अंग्रेजी एवं हिंदी आध्यात्मिक गाइड, सात्विक भोजन व होटल, विशेष मंदिर दर्शन",
      ptsEn: "Bilingual Spiritual Host, Verified Hotels & Sattvic Meals, Guided Temple Darshan",
    });
    await fetchAllData();
    showToast("✓ नया आध्यात्मिक यात्रा पैकेज जुड़ गया!");
  }

  async function handleDeleteTour(id: string) {
    if (!confirm("इस यात्रा पैकेज को हटाएं?")) return;
    await deleteDoc(doc(db, "tours", id));
    await fetchAllData();
    showToast("यात्रा पैकेज हटा दिया गया");
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#120A08] text-[#F3D599] text-lg">
        ॐ दिव्य ज्ञान गंगा लोड हो रहा है...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#120A08] p-6">
        <div className="bg-[#FFFDF9] border-2 border-[#C28E36] rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
          <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-[#160E0C] text-[#F3D599] border border-[#C28E36] flex items-center justify-center text-2xl">
            ॐ
          </div>
          <h1 className="text-2xl font-semibold text-[#160E0C] mb-1">दिव्य ज्ञान गंगा — Admin</h1>
          <p className="text-sm text-[#5A4D45] mb-6">केवल अधिकृत संपादक ईमेल व पासवर्ड से प्रवेश करें</p>

          <form onSubmit={handleLogin} className="space-y-3 text-left">
            <div>
              <label className="block text-xs font-bold text-[#160E0C] mb-1">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C28E36]/50 bg-[#FAF6EE] text-sm outline-none focus:border-[#C84B1C]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#160E0C] mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C28E36]/50 bg-[#FAF6EE] text-sm outline-none focus:border-[#C84B1C]"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#C84B1C] hover:bg-[#A63A11] text-white font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              <ShieldCheck className="w-4 h-4" /> सुरक्षित लॉग-इन करें
            </button>
          </form>
          {loginError && <p className="text-xs text-red-700 font-semibold mt-3">{loginError}</p>}
        </div>
      </div>
    );
  }

  const filteredArticles = articles.filter((a) => (a.status || "published") === articleStatusTab);

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#1E1714]">
      <header className="bg-[#160E0C] text-[#FAF6EE] border-b-2 border-[#C28E36] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xl text-[#F3D599]">ॐ दिव्य ज्ञान गंगा — Admin</span>
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-900/50 border border-emerald-500/50 text-emerald-200">
              Firestore Secured
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 border border-[#F3D599]/30"
            >
              <ExternalLink className="w-3.5 h-3.5" /> लाइव वेबसाइट
            </a>
            <button
              onClick={() => signOut(auth)}
              className="px-3.5 py-2 rounded-lg bg-red-900/40 hover:bg-red-800/60 text-xs font-semibold flex items-center gap-1.5 border border-red-400/30"
            >
              <LogOut className="w-3.5 h-3.5" /> लॉग आउट
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-wrap gap-3 mb-7 pb-4 border-b border-[#C28E36]/35">
          <button
            onClick={() => setSectionTab("articles")}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 border transition ${
              sectionTab === "articles"
                ? "bg-[#160E0C] text-[#F3D599] border-[#C28E36]"
                : "bg-[#FFFDF9] text-[#160E0C] border-[#C28E36]/40"
            }`}
          >
            <FileText className="w-4 h-4" /> सनातन लेख एवं गाइड ({articles.length})
          </button>
          <button
            onClick={() => setSectionTab("tours")}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 border transition ${
              sectionTab === "tours"
                ? "bg-[#160E0C] text-[#F3D599] border-[#C28E36]"
                : "bg-[#FFFDF9] text-[#160E0C] border-[#C28E36]/40"
            }`}
          >
            <Compass className="w-4 h-4" /> आध्यात्मिक यात्रा पैकेज ({tours.length})
          </button>
          <button
            onClick={() => {
              setSectionTab("reviews");
              loadReviews();
            }}
            className={`px-5 py-2.5 rounded-xl font-bold text-sm transition ${
              sectionTab === "reviews"
                ? "bg-[#C84B1C] text-white"
                : "bg-white text-[#160E0C] border border-[#C28E36]/40"
            }`}
          >
            Reviews ({reviews.filter((r) => r.status === "pending").length} Pending)
          </button>
        </div>

        {sectionTab === "reviews" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setReviewFilter("pending")}
                  className={`px-4 py-2 rounded-lg text-sm font-bold ${
                    reviewFilter === "pending"
                      ? "bg-[#160E0C] text-[#F3D599]"
                      : "bg-white text-[#160E0C] border border-[#C28E36]/40"
                  }`}
                >
                  Pending ({reviews.filter((r) => r.status === "pending").length})
                </button>
                <button
                  onClick={() => setReviewFilter("approved")}
                  className={`px-4 py-2 rounded-lg text-sm font-bold ${
                    reviewFilter === "approved"
                      ? "bg-[#160E0C] text-[#F3D599]"
                      : "bg-white text-[#160E0C] border border-[#C28E36]/40"
                  }`}
                >
                  Approved ({reviews.filter((r) => r.status === "approved").length})
                </button>
              </div>
              <button
                onClick={loadReviews}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-white border border-[#C28E36]/40 hover:bg-[#F4ECDC]"
              >
                ↻ Refresh
              </button>
            </div>

            {reviews.filter((r) => r.status === reviewFilter).length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-[#C28E36]/30 text-sm text-[#5C4528]">
                No {reviewFilter} reviews yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {reviews
                  .filter((r) => r.status === reviewFilter)
                  .map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-white rounded-2xl p-5 border border-[#C28E36]/35 shadow-sm flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-[#160E0C]">{rev.name}</h3>
                            <p className="text-xs text-[#C84B1C]">
                              {rev.city} • {rev.category} • {"★".repeat(rev.rating || 5)}
                            </p>
                          </div>
                          <span className="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#F4ECDC] text-[#5C4528]">
                            {rev.status}
                          </span>
                        </div>
                        <p className="text-sm text-[#3A2D25] leading-relaxed">“{rev.message}”</p>
                        {rev.imageUrl && (
                          <img
                            src={rev.imageUrl}
                            alt={rev.name}
                            className="w-full h-40 object-cover rounded-xl border border-[#C28E36]/25"
                          />
                        )}
                        {rev.youtubeUrl && (
                          <a
                            href={rev.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block text-xs font-bold text-blue-600 underline"
                          >
                            ▶ Open YouTube Video
                          </a>
                        )}
                      </div>

                      <div className="flex gap-2 pt-3 border-t border-[#C28E36]/20">
                        {rev.status === "pending" ? (
                          <button
                            onClick={() => handleReviewStatus(rev.id, "approved")}
                            className="flex-1 py-2 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-700"
                          >
                            ✓ Approve & Publish
                          </button>
                        ) : (
                          <button
                            onClick={() => handleReviewStatus(rev.id, "pending")}
                            className="flex-1 py-2 rounded-lg bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
                          >
                            Move to Pending
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteReview(rev.id)}
                          className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {sectionTab === "articles" && (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#C28E36]/45 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-[#160E0C] mb-4 pb-3 border-b border-[#C28E36]/30 flex items-center justify-between">
                <span>{editingArticle ? "लेख संपादित करें (Edit Article)" : "नया धार्मिक / सांस्कृतिक लेख लिखें"}</span>
                {editingArticle && (
                  <button
                    type="button"
                    onClick={() => setEditingArticle(null)}
                    className="text-xs text-[#C84B1C] underline"
                  >
                    रद्द करें
                  </button>
                )}
              </h2>

              <form
                onSubmit={editingArticle ? handleUpdateArticle : (e) => handleCreateArticle(e, "published")}
                className="space-y-4"
              >
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">श्रेणी (हिंदी)</label>
                    <input
                      type="text"
                      value={editingArticle ? editingArticle.catHi : newPost.catHi}
                      onChange={(e) =>
                        editingArticle
                          ? setEditingArticle({ ...editingArticle, catHi: e.target.value })
                          : setNewPost({ ...newPost, catHi: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Category (English)</label>
                    <input
                      type="text"
                      value={editingArticle ? editingArticle.catEn : newPost.catEn}
                      onChange={(e) =>
                        editingArticle
                          ? setEditingArticle({ ...editingArticle, catEn: e.target.value })
                          : setNewPost({ ...newPost, catEn: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">शीर्षक (Title — हिंदी) *</label>
                    <input
                      type="text"
                      placeholder="उदा. बद्रीनाथ धाम की पौराणिक महिमा..."
                      value={editingArticle ? editingArticle.titleHi : newPost.titleHi}
                      onChange={(e) =>
                        editingArticle
                          ? setEditingArticle({ ...editingArticle, titleHi: e.target.value })
                          : setNewPost({ ...newPost, titleHi: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Title (English)</label>
                    <input
                      type="text"
                      placeholder="e.g. Badrinath Dham: Sacred Himalayan Shrine"
                      value={editingArticle ? editingArticle.titleEn : newPost.titleEn}
                      onChange={(e) =>
                        editingArticle
                          ? setEditingArticle({ ...editingArticle, titleEn: e.target.value })
                          : setNewPost({ ...newPost, titleEn: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">संस्कृत श्लोक / मंत्र</label>
                  <input
                    type="text"
                    value={editingArticle ? editingArticle.shloka : newPost.shloka}
                    onChange={(e) =>
                      editingArticle
                        ? setEditingArticle({ ...editingArticle, shloka: e.target.value })
                        : setNewPost({ ...newPost, shloka: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-[#F2E8D7]/65 border border-[#C28E36]/40 space-y-2.5">
                  <label className="block text-xs font-bold text-[#160E0C]">
                    कवर इमेज (डिवाइस से अपलोड करें या गैलरी से चुनें)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="px-3.5 py-2 rounded-lg bg-[#160E0C] text-[#F3D599] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" />
                      {uploadingTarget === "newArt" || uploadingTarget === "editArt"
                        ? "WebP अपलोड हो रहा है..."
                        : "फ़ोन / iMac से फोटो चुनें"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageUpload(e.target.files?.[0], editingArticle ? "editArt" : "newArt")
                        }
                      />
                    </label>
                    <select
                      value={editingArticle ? editingArticle.cover : newPost.cover}
                      onChange={(e) =>
                        editingArticle
                          ? setEditingArticle({ ...editingArticle, cover: e.target.value })
                          : setNewPost({ ...newPost, cover: e.target.value })
                      }
                      className="px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FFFDF9] text-xs"
                    >
                      <option value="/images/hero-ganga-aarti.webp">Ganga Aarti Dusk</option>
                      <option value="/images/tour-haridwar.webp">Haridwar & Rishikesh</option>
                      <option value="/images/tour-kashi.webp">Varanasi Kashi Ghats</option>
                      <option value="/images/tour-vrindavan.webp">Vrindavan Temple</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={editingArticle ? editingArticle.cover : newPost.cover}
                    onChange={(e) =>
                      editingArticle
                        ? setEditingArticle({ ...editingArticle, cover: e.target.value })
                        : setNewPost({ ...newPost, cover: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-[#C28E36]/40 bg-[#FFFDF9] text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">पूरा लेख (हिंदी में) *</label>
                  <textarea
                    rows={5}
                    placeholder="यहाँ हिंदी में विस्तार से लेख लिखें..."
                    value={editingArticle ? editingArticle.bodyHi : newPost.bodyHi}
                    onChange={(e) =>
                      editingArticle
                        ? setEditingArticle({ ...editingArticle, bodyHi: e.target.value })
                        : setNewPost({ ...newPost, bodyHi: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Full Essay (English — optional)</label>
                  <textarea
                    rows={4}
                    placeholder="Write English translation for global visitors..."
                    value={editingArticle ? editingArticle.bodyEn : newPost.bodyEn}
                    onChange={(e) =>
                      editingArticle
                        ? setEditingArticle({ ...editingArticle, bodyEn: e.target.value })
                        : setNewPost({ ...newPost, bodyEn: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                  />
                </div>

                {editingArticle ? (
                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#C84B1C] hover:bg-[#A63A11] text-white font-bold text-sm"
                  >
                    बदलाव सेव करें (Save Changes)
                  </button>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={(e) => handleCreateArticle(e, "draft")}
                      className="py-3 rounded-lg bg-[#F2E8D7] hover:bg-[#E6D6BC] text-[#160E0C] border border-[#C28E36] font-bold text-sm"
                    >
                      Draft में सेव करें
                    </button>
                    <button
                      type="submit"
                      className="py-3 rounded-lg bg-[#C84B1C] hover:bg-[#A63A11] text-white font-bold text-sm flex items-center justify-center gap-2"
                    >
                      <PlusCircle className="w-4 h-4" /> सीधे Publish करें
                    </button>
                  </div>
                )}
              </form>
            </div>

            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#C28E36]/45 rounded-2xl p-6 shadow-sm">
              <div className="flex gap-2 mb-4 pb-3 border-b border-[#C28E36]/30">
                <button
                  onClick={() => setArticleStatusTab("published")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                    articleStatusTab === "published"
                      ? "bg-[#160E0C] text-[#F3D599]"
                      : "bg-[#FAF6EE] text-[#5A4D45]"
                  }`}
                >
                  Published ({articles.filter((a) => (a.status || "published") === "published").length})
                </button>
                <button
                  onClick={() => setArticleStatusTab("draft")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold ${
                    articleStatusTab === "draft"
                      ? "bg-[#160E0C] text-[#F3D599]"
                      : "bg-[#FAF6EE] text-[#5A4D45]"
                  }`}
                >
                  Drafts ({articles.filter((a) => a.status === "draft").length})
                </button>
              </div>

              <div className="space-y-3">
                {filteredArticles.length === 0 ? (
                  <p className="text-sm text-[#5A4D45]">इस टैब में अभी कोई लेख नहीं है।</p>
                ) : (
                  filteredArticles.map((art) => (
                    <div
                      key={art.id}
                      className="p-3.5 rounded-xl bg-[#FAF6EE] border border-[#C28E36]/35 flex justify-between items-start gap-3"
                    >
                      <div>
                        <span className="text-[11px] font-bold text-[#C84B1C] uppercase">{art.catHi}</span>
                        <h4 className="font-semibold text-sm text-[#160E0C] mt-0.5">{art.titleHi}</h4>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => togglePublishStatus(art)}
                          title={art.status === "published" ? "Move to Draft" : "Publish Now"}
                          className="p-1.5 rounded-md bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingArticle(art)}
                          title="Edit"
                          className="p-1.5 rounded-md bg-amber-100 text-amber-900 hover:bg-amber-200"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(art.id)}
                          title="Delete"
                          className="p-1.5 rounded-md bg-red-100 text-red-700 hover:bg-red-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {sectionTab === "tours" && (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#C28E36]/45 rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-[#160E0C] mb-4 pb-3 border-b border-[#C28E36]/30">
                नया आध्यात्मिक यात्रा पैकेज जोड़ें
              </h2>
              <form onSubmit={handleCreateTour} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">अवधि (हिंदी)</label>
                    <input
                      type="text"
                      value={newTour.durHi}
                      onChange={(e) => setNewTour({ ...newTour, durHi: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Duration (English)</label>
                    <input
                      type="text"
                      value={newTour.durEn}
                      onChange={(e) => setNewTour({ ...newTour, durEn: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                      required
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">यात्रा का नाम (हिंदी) *</label>
                    <input
                      type="text"
                      placeholder="उदा. बद्रीनाथ – केदारनाथ दिव्य दर्शन"
                      value={newTour.titleHi}
                      onChange={(e) => setNewTour({ ...newTour, titleHi: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Tour Title (English)</label>
                    <input
                      type="text"
                      placeholder="e.g. Badrinath & Kedarnath Pilgrimage"
                      value={newTour.titleEn}
                      onChange={(e) => setNewTour({ ...newTour, titleEn: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="px-3.5 py-2 rounded-lg bg-[#160E0C] text-[#F3D599] text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {uploadingTarget === "newTour" ? "अपलोड हो रहा है..." : "यात्रा फोटो अपलोड करें"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e.target.files?.[0], "newTour")}
                    />
                  </label>
                  <input
                    type="text"
                    value={newTour.img}
                    onChange={(e) => setNewTour({ ...newTour, img: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-xs"
                    required
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">विवरण (हिंदी) *</label>
                    <textarea
                      rows={3}
                      value={newTour.descHi}
                      onChange={(e) => setNewTour({ ...newTour, descHi: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Description (English)</label>
                    <textarea
                      rows={3}
                      value={newTour.descEn}
                      onChange={(e) => setNewTour({ ...newTour, descEn: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-[#C84B1C] hover:bg-[#A63A11] text-white font-bold text-sm"
                >
                  यात्रा पैकेज जोड़ें (Publish Tour)
                </button>
              </form>
            </div>

            <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#C28E36]/45 rounded-2xl p-6 shadow-sm space-y-3">
              <h3 className="font-semibold text-[#160E0C] pb-2 border-b border-[#C28E36]/30">
                लाइव यात्रा पैकेज ({tours.length})
              </h3>
              {tours.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-xl bg-[#FAF6EE] border border-[#C28E36]/35 flex justify-between items-center gap-3"
                >
                  <div>
                    <span className="text-[11px] font-bold text-[#C84B1C]">{t.durHi}</span>
                    <h4 className="font-semibold text-sm text-[#160E0C]">{t.titleHi}</h4>
                  </div>
                  <button
                    onClick={() => handleDeleteTour(t.id)}
                    className="p-1.5 rounded-md bg-red-100 text-red-700 hover:bg-red-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-[#160E0C] text-[#F3D599] border border-[#C28E36] px-5 py-3 rounded-xl shadow-2xl text-sm font-semibold z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
