require("dotenv").config({ path: ".env.local" });
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : require("../service-account.json");

if (!getApps().length) {
  initializeApp({ credential: cert(serviceAccount) });
}

const db = getFirestore();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"];
const DRY_RUN = process.argv.includes("--dry-run");

const SANATAN_TOPICS = [
  { topic: "केदारनाथ और बद्रीनाथ धाम की पौराणिक कथा एवं यात्रा मार्गदर्शन", catHi: "तीर्थ परिचय • 8 मिनट पाठ", catEn: "PILGRIMAGE GUIDE • 8 MIN READ", cover: "/images/tour-haridwar.webp", interest: "Haridwar - Rishikesh Spiritual Tour" },
  { topic: "काशी विश्वनाथ और गंगा आरती का आध्यात्मिक महत्व", catHi: "सांस्कृतिक धरोहर • 7 मिनट पाठ", catEn: "CULTURAL HERITAGE • 7 MIN READ", cover: "/images/tour-kashi.webp", interest: "Kashi - Prayagraj - Ayodhya Heritage Tour" },
  { topic: "श्रीमद्भगवद्गीता के वे 5 श्लोक जो जीवन का तनाव दूर करते हैं", catHi: "वैदिक दर्शन • 7 मिनट पाठ", catEn: "VEDIC WISDOM • 7 MIN READ", cover: "/images/hero-ganga-aarti.webp", interest: "Haridwar - Rishikesh Spiritual Tour" },
  { topic: "वृंदावन के बांके बिहारी मंदिर और गोवर्धन परिक्रमा की परंपरा", catHi: "भक्ति दर्शन • 8 मिनट पाठ", catEn: "BHAKTI PHILOSOPHY • 8 MIN READ", cover: "/images/tour-vrindavan.webp", interest: "Mathura - Vrindavan Bhakti Retreat" },
  { topic: "प्रयागराज त्रिवेणी संगम स्नान का पौराणिक व वैज्ञानिक महत्व", catHi: "तीर्थ परिचय • 7 मिनट पाठ", catEn: "PILGRIMAGE GUIDE • 7 MIN READ", cover: "/images/tour-kashi.webp", interest: "Kashi - Prayagraj - Ayodhya Heritage Tour" },
  { topic: "हरिद्वार हर की पौड़ी और ब्रह्मकुंड में संध्या दीपदान का रहस्य", catHi: "आध्यात्मिक परंपरा • 7 मिनट पाठ", catEn: "SACRED RITUALS • 7 MIN READ", cover: "/images/hero-ganga-aarti.webp", interest: "Haridwar - Rishikesh Spiritual Tour" },
  { topic: "अयोध्या श्री राम जन्मभूमि मंदिर की वास्तुकला और सरयू आरती का महत्व", catHi: "सांस्कृतिक धरोहर • 8 मिनट पाठ", catEn: "CULTURAL HERITAGE • 8 MIN READ", cover: "/images/tour-kashi.webp", interest: "Kashi - Prayagraj - Ayodhya Heritage Tour" },
  { topic: "ऋषिकेश में ध्यान, प्राणायाम और आश्रम जीवन का आध्यात्मिक विज्ञान", catHi: "वैदिक दर्शन • 7 मिनट पाठ", catEn: "VEDIC WISDOM • 7 MIN READ", cover: "/images/tour-haridwar.webp", interest: "Haridwar - Rishikesh Spiritual Tour" },
  { topic: "एकादशी व्रत की विधि, पौराणिक कथा और इसका आध्यात्मिक व शारीरिक लाभ", catHi: "व्रत व परंपरा • 7 मिनट पाठ", catEn: "SACRED FASTS • 7 MIN READ", cover: "/images/hero-ganga-aarti.webp", interest: "Mathura - Vrindavan Bhakti Retreat" },
  { topic: "द्वादश ज्योतिर्लिंग: भारत के 12 पावन शिवधामों का आध्यात्मिक परिचय", catHi: "तीर्थ परिचय • 9 मिनट पाठ", catEn: "PILGRIMAGE GUIDE • 9 MIN READ", cover: "/images/tour-kashi.webp", interest: "Kashi - Prayagraj - Ayodhya Heritage Tour" }
];

function countWords(str = "") {
  return str.trim().split(/\s+/).filter(Boolean).length;
}

async function generateWithFallback(prompt) {
  let lastErr;
  for (const modelName of MODELS) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const res = await model.generateContent(prompt);
      const text = res.response.text();
      if (text) return text;
    } catch (e) {
      lastErr = e;
      console.log(`Model ${modelName} failed, trying next...`);
    }
  }
  throw lastErr;
}


async function updateDailyShloka() {
  const prompt = [
    "आप 'दिव्य ज्ञान गंगा' के सनातन विद्वान हैं। श्रीमद्भगवद्गीता, उपनिषद, रामचरितमानस या वेद से एक 100% शुद्ध, प्रसिद्ध और प्रेरणादायक संस्कृत श्लोक चुनें (केवल 'कर्मण्येवाधिकारस्ते' को छोड़कर)।",
    "केवल शुद्ध JSON में उत्तर दें (बिना markdown fences के):",
    "{",
    '  "shloka": "॥ शुद्ध और पूर्ण संस्कृत श्लोक ॥",',
    '  "sourceHi": "ग्रंथ का नाम हिंदी में (जैसे: श्रीमद्भगवद्गीता 2.47)",',
    '  "sourceEn": "Source name in English (e.g., Bhagavad Gita 2.47)",',
    '  "meaningHi": "एक सरल व सटीक वाक्य में हिंदी अर्थ",',
    '  "meaningEn": "One crisp, accurate sentence English meaning"',
    "}"
  ].join("\n");

  const raw = await generateWithFallback(prompt);
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  const s = JSON.parse(cleaned);

  const payload = {
    shloka: s.shloka,
    sourceHi: s.sourceHi || "श्रीमद्भगवद्गीता",
    sourceEn: s.sourceEn || "Bhagavad Gita",
    meaningHi: s.meaningHi,
    meaningEn: s.meaningEn,
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (DRY_RUN) {
    console.log("DRY RUN DAILY SHLOKA:\n", JSON.stringify(payload, null, 2));
    return;
  }

  await db.collection("site_config").doc("daily_shloka").set(payload);
  console.log("✅ Daily Shloka updated live in Firestore:", payload.shloka);
}

async function run() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY .env.local me nahi mili!");
  }

  const recentSnap = await db.collection("articles").orderBy("createdAt", "desc").limit(10).get();
  const recentTopics = recentSnap.docs.map((d) => (d.data().titleHi || "").toLowerCase());

  const available = SANATAN_TOPICS.filter((item) => {
    const key = item.topic.split(" ")[0].toLowerCase();
    return !recentTopics.some((t) => t.includes(key));
  });

  const pool = available.length > 0 ? available : SANATAN_TOPICS;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  console.log("Generating research-based SEO Sanatan draft on:", pick.topic);

  const prompt = `आप 'दिव्य ज्ञान गंगा' (Divya Gyaan Ganga) के वरिष्ठ सनातन धर्म शोधकर्ता, विद्वान संपादक एवं SEO विशेषज्ञ हैं।
नीचे दिए गए विषय पर एक पूर्णतः प्रमाणिक, गहन शोध-आधारित और Google SEO के अनुकूल द्विभाषी (Hindi + English) लेख लिखें।

विषय: ${pick.topic}

सख्त नियम (अनिवार्य):
1. लंबाई (Word Count): bodyHi **720 से 880 शब्दों के बीच** और bodyEn **720 से 880 शब्दों के बीच** होना ही चाहिए। 700 से कम शब्द स्वीकार्य नहीं हैं।
2. तथ्य एवं शुद्धता (Research & Accuracy): कोई भी पौराणिक कथा, नाम, स्थान, राज्य, संख्या या संस्कृत श्लोक गलत या आधा न लिखें। यदि विषय में 12 ज्योतिर्लिंग या 5 श्लोक जैसे बहु-अंकीय तथ्य हों, तो **एक भी नाम या जानकारी न छोड़ें**—प्रत्येक का सही नाम, स्थान व संक्षिप्त महत्व दें।
3. वर्तनी (Spelling): हिंदी की मात्राएँ व संस्कृत श्लोक बिल्कुल शुद्ध हों।
4. संपूर्ण संरचना (Subheadings): लेख में ये सभी खंड स्पष्ट उपशीर्षकों के साथ शामिल हों (पैराग्राफ के बीच \\n\\n रखें):
   - भूमिका और मुख्य महत्व
   - पौराणिक एवं ऐतिहासिक आधार (प्रामाणिक ग्रंथ/पुराण के संदर्भ सहित)
   - संपूर्ण विवरण / मुख्य बिंदु (कुछ भी न छूटे)
   - यात्रा, दर्शन या साधना मार्गदर्शन (स्थान, समय, नियम, तैयारी)
   - आध्यात्मिक एवं वैज्ञानिक दृष्टिकोण
   - निष्कर्ष
5. केवल शुद्ध JSON में उत्तर दें (बिना markdown code fences के):

{
  "slug": "english-seo-friendly-url-slug-lowercase",
  "titleHi": "आकर्षक और SEO-अनुकूल हिंदी शीर्षक (55-65 अक्षर)",
  "titleEn": "Compelling SEO-friendly English title (55-65 chars)",
  "metaDescriptionHi": "140-155 अक्षरों का सटीक हिंदी मेटा विवरण",
  "metaDescriptionEn": "140-155 char crisp English meta description",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5", "keyword6"],
  "shloka": "॥ इस विषय से जुड़ा एक 100% शुद्ध और पूर्ण संस्कृत श्लोक ॥",
  "bodyHi": "720-880 शब्दों का संपूर्ण, शोध-आधारित और शुद्ध हिंदी लेख...",
  "bodyEn": "720-880 words complete, research-based English article for global seekers...",
  "faqsHi": [
    { "q": "प्रश्न 1?", "a": "सटीक उत्तर 1" },
    { "q": "प्रश्न 2?", "a": "सटीक उत्तर 2" },
    { "q": "प्रश्न 3?", "a": "सटीक उत्तर 3" },
    { "q": "प्रश्न 4?", "a": "सटीक उत्तर 4" }
  ],
  "faqsEn": [
    { "q": "Question 1?", "a": "Accurate answer 1" },
    { "q": "Question 2?", "a": "Accurate answer 2" },
    { "q": "Question 3?", "a": "Accurate answer 3" },
    { "q": "Question 4?", "a": "Accurate answer 4" }
  ]
}`;

  let data;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const raw = await generateWithFallback(
      attempt === 1
        ? prompt
        : `${prompt}\n\nचेतावनी: पिछले प्रयास में शब्द संख्या 700 से कम थी। इस बार bodyHi और bodyEn दोनों को अनिवार्य रूप से 750 से 850 शब्दों के बीच लिखें और कोई भी तथ्य न छोड़ें।`
    );
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    data = JSON.parse(cleaned);
    const hiWords = countWords(data.bodyHi);
    const enWords = countWords(data.bodyEn);
    console.log(`Attempt ${attempt} word count -> Hindi: ${hiWords}, English: ${enWords}`);
    if (hiWords >= 700 && enWords >= 700) break;
  }

  const draftDoc = {
    slug: data.slug || `sanatan-article-${Date.now()}`,
    catHi: pick.catHi,
    catEn: pick.catEn,
    titleHi: data.titleHi,
    titleEn: data.titleEn,
    metaDescriptionHi: data.metaDescriptionHi || "",
    metaDescriptionEn: data.metaDescriptionEn || "",
    keywords: Array.isArray(data.keywords) ? data.keywords : [],
    shloka: data.shloka || "॥ असतो मा सद्गमय • तमसो मा ज्योतिर्गमय ॥",
    cover: pick.cover,
    bodyHi: data.bodyHi,
    bodyEn: data.bodyEn,
    faqsHi: Array.isArray(data.faqsHi) ? data.faqsHi : [],
    faqsEn: Array.isArray(data.faqsEn) ? data.faqsEn : [],
    interest: pick.interest,
    status: "draft",
    createdAt: FieldValue.serverTimestamp(),
  };

  if (DRY_RUN) {
    console.log("Final Hindi word count:", countWords(draftDoc.bodyHi));
    console.log("Final English word count:", countWords(draftDoc.bodyEn));
    console.log("DRY RUN OUTPUT:\n", JSON.stringify(draftDoc, null, 2));
    await updateDailyShloka();
    return;
  }

  const ref = await db.collection("articles").add(draftDoc);
  console.log("✅ Research-based SEO Sanatan draft saved to Firestore! ID:", ref.id);
  await updateDailyShloka();
}

run().catch((err) => {
  console.error("❌ Bot error:", err.message);
  process.exit(1);
});
