"use client";

import {useEffect, useState, useRef} from "react";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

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

const DEFAULT_ARTICLES: Article[] = [
  {
    id: "haridwar",
    catHi: "तीर्थ परिचय • 6 मिनट पाठ",
    catEn: "PILGRIMAGE GUIDE • 6 MIN READ",
    titleHi: "हरिद्वार और ऋषिकेश: हिमालय की गोद में आध्यात्मिक शांति के दो केंद्र",
    titleEn: "Haridwar & Rishikesh: Twin Gateways to Himalayan Spirituality",
    shloka: "॥ गंगे च यमुने चैव गोदावरि सरस्वति । नर्मदे सिन्धु कावेरि जलेऽस्मिन् सन्निधिं कुरु ॥",
    cover: "/images/tour-haridwar.webp",
    bodyHi:
      "भारत की आध्यात्मिक यात्रा में हरिद्वार और ऋषिकेश का स्थान अद्वितीय है। शास्त्रों में हरिद्वार को 'मायापुरी' और सप्तपुरियों में प्रमुख मोक्षदायिनी नगरी कहा गया है। यहीं से माँ गंगा हिमालय की दुर्गम कंदराओं को पार कर मानव कल्याण के लिए समतल भूमि पर अवतरित होती हैं।\n\nहर की पौड़ी के ब्रह्मकुंड पर प्रतिदिन सूर्यास्त के समय होने वाली गंगा आरती में जब सैकड़ों प्रज्वलित दीप जल की धारा में प्रवाहित होते हैं, तो संपूर्ण वातावरण वैदिक मंत्रों और शंखनाद से गूंज उठता है।\n\nहरिद्वार से मात्र 24 किलोमीटर दूर ऋषिकेश प्राचीन ऋषि-मुनियों की तपोभूमि रहा है। यहाँ के आश्रमों में प्रातः कालीन ध्यान, प्राणायाम और भगवद्गीता स्वाध्याय साधकों को जीवन की नई दिशा प्रदान करता है।",
    bodyEn:
      "In the sacred geography of India, Haridwar and Rishikesh hold an irreplaceable place. Revered in ancient scriptures as one of the seven sacred cities (Saptapuri), Haridwar marks the exact threshold where the holy River Ganga descends from the Himalayas onto the northern plains.\n\nAt dusk, the evening Ganga Aarti at Har Ki Pauri transforms the riverbanks into a sea of golden oil lamps, Vedic hymns, and conch resonance.\n\nJust 24 kilometers upstream lies Rishikesh, historically known as the land of sages, offering authentic yoga, mantra meditation, and quiet contemplation along the turquoise waters of the Ganga.",
    interest: "Haridwar - Rishikesh Spiritual Tour",
  },
  {
    id: "kashi",
    catHi: "सांस्कृतिक धरोहर • 7 मिनट पाठ",
    catEn: "CULTURAL HERITAGE • 7 MIN READ",
    titleHi: "काशी, प्रयागराज और अयोध्या: सनातन संस्कृति का पावन त्रिकोण",
    titleEn: "Kashi, Prayagraj & Ayodhya: The Sacred Triangle of India",
    shloka: "॥ काश्यां हि काशते काशी काशी सर्वप्रकाशिका ॥",
    cover: "/images/tour-kashi.webp",
    bodyHi:
      "उत्तर भारत की आध्यात्मिक चेतना का केंद्र काशी, प्रयागराज और अयोध्या का यह पावन त्रिकोण है। काशी—जिसे अविमुक्त क्षेत्र कहा जाता है—सदियों से वेद, व्याकरण, संगीत और दर्शन की राजधानी रही है।\n\nप्रयागराज में गंगा, यमुना और अदृश्य सरस्वती का त्रिवेणी संगम है, जबकि अयोध्या धाम में पावन सरयू नदी के तट पर भगवान श्री राम के आदर्श, धर्म और लोककल्याण की परंपरा आज भी जीवंत है।",
    bodyEn:
      "The spiritual heartland of northern India beats along the sacred triangle of Kashi, Prayagraj, and Ayodhya. Kashi has shone for millennia as a center of Vedic learning, classical music, and Shaiva philosophy.\n\nPrayagraj hosts the sacred Triveni Sangam, while Ayodhya along the River Sarayu stands as the timeless birthplace of Lord Sri Rama.",
    interest: "Kashi - Prayagraj - Ayodhya Heritage Tour",
  },
  {
    id: "vrindavan",
    catHi: "भक्ति दर्शन • 5 मिनट पाठ",
    catEn: "BHAKTI PHILOSOPHY • 5 MIN READ",
    titleHi: "ब्रज और वृंदावन: प्रेम, संकीर्तन और मंदिर स्थापत्य की दिव्य परंपरा",
    titleEn: "Braj & Vrindavan: The Living Tradition of Devotion & Sacred Chant",
    shloka: "॥ राधे राधे गोविंद, गोविंद राधे ॥",
    cover: "/images/tour-vrindavan.webp",
    bodyHi:
      "ब्रज भूमि और वृंदावन भारतीय भक्ति परंपरा का हृदय है। यहाँ आध्यात्मिकता केवल शास्त्रों के अध्ययन तक सीमित नहीं, बल्कि संगीत, संकीर्तन, सेवा और प्रेममय भक्ति के रूप में हर मंदिर प्रांगण में जीवंत दिखाई देती है।\n\nयमुना आरती और श्री गिरिराज गोवर्धन की परिक्रमा प्रकृति, भक्ति और सनातन संस्कृति के प्रति कृतज्ञता व्यक्त करने का अनुपम माध्यम है।",
    bodyEn:
      "The sacred land of Braj and Vrindavan represents the devotional heart of Indian spirituality. Here, philosophy transforms into living devotion expressed through temple kirtans, hospitality, and sacred music.\n\nWalking the sacred Govardhan parikrama path and attending evening Yamuna Aarti offer a deeply grounding immersion into India's Bhakti tradition.",
    interest: "Mathura - Vrindavan Bhakti Retreat",
  },
];

const DEFAULT_TOURS: TourItem[] = [
  {
    id: "t1",
    durHi: "5 दिन / 4 रात • हिमालय व गंगा",
    durEn: "5 DAYS / 4 NIGHTS • HIMALAYAN GANGA",
    titleHi: "हरिद्वार – ऋषिकेश – देवप्रयाग आध्यात्मिक प्रवास",
    titleEn: "Haridwar, Rishikesh & Devprayag Ashram Immersion",
    img: "/images/tour-haridwar.webp",
    descHi: "गंगा आरती, वैदिक यज्ञ सहभागिता, हिमालय के शांत आश्रमों में ध्यान और संगम दर्शन।",
    descEn: "Experience evening Ganga Aarti, traditional Vedic fire rituals, guided ashram stays, and the sacred confluence at Devprayag.",
    ptsHi: "अंग्रेजी एवं हिंदी जानकार आध्यात्मिक गाइड, आश्रम निवास व सात्विक भोजन, गंगा तट पर विशेष संकल्प पूजा",
    ptsEn: "Bilingual Spiritual & Cultural Host, Clean Ashram/Heritage Stay & Private Transport, Authentic Vedic Rituals on Ganga",
  },
  {
    id: "t2",
    durHi: "6 दिन / 5 रात • सनातन त्रिकोण",
    durEn: "6 DAYS / 5 NIGHTS • SACRED TRIANGLE",
    titleHi: "काशी – प्रयागराज – अयोध्या तीर्थ दर्शन यात्रा",
    titleEn: "Kashi, Prayagraj & Ayodhya Heritage Pilgrimage",
    img: "/images/tour-kashi.webp",
    descHi: "बाबा विश्वनाथ दर्शन, नौका विहार, त्रिवेणी संगम स्नान और श्री राम जन्मभूमि अयोध्या की संपूर्ण यात्रा।",
    descEn: "Sunrise boat ride in Varanasi, Kashi Vishwanath darshan, Triveni Sangam in Prayagraj, and Sri Ram Janmabhoomi in Ayodhya.",
    ptsHi: "एयरपोर्ट/स्टेशन पिकअप और सत्यापित होटल, मंदिर दर्शन व ऐतिहासिक वॉक, परिवार व छोटे समूहों हेतु कस्टम प्लान",
    ptsEn: "Airport/Station Transfers & Verified Hotels, Guided Temple Heritage Walks, Customizable for Solo Seekers & Groups",
  },
  {
    id: "t3",
    durHi: "4 दिन / 3 रात • भक्ति मार्ग",
    durEn: "4 DAYS / 3 NIGHTS • BHAKTI TRAIL",
    titleHi: "मथुरा – वृंदावन – गोवर्धन भक्ति यात्रा",
    titleEn: "Mathura, Vrindavan & Govardhan Bhakti Retreat",
    img: "/images/tour-vrindavan.webp",
    descHi: "बांके बिहारी दर्शन, यमुना आरती, गोवर्धन परिक्रमा और ब्रज की दिव्य भक्ति संस्कृति का अनुभव।",
    descEn: "Immerse in the devotional heritage of Braj, temple kirtans, Yamuna Aarti, and guided Govardhan parikrama.",
    ptsHi: "संध्या भजन-कीर्तन व सत्संग सहभागिता, दिल्ली एयरपोर्ट से सीधी कार सुविधा, सुरक्षित एवं पारिवारिक आतिथ्य",
    ptsEn: "Evening Kirtan & Satsang Sessions, Direct Private Transfer from New Delhi Airport, Safe & Respectful Hospitality",
  },
];

export default function HomePage() {
  const [lang, setLang] = useState<"hi" | "en">("hi");
  const [articles, setArticles] = useState<Article[]>(DEFAULT_ARTICLES);
  const [tours, setTours] = useState<TourItem[]>(DEFAULT_TOURS);
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [shopCat, setShopCat] = useState<string>("all");
  const [gangaSize, setGangaSize] = useState<string>("2L");
  const [bhaktiOn, setBhaktiOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const droneOscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  function toggleBhaktiAudio() {
    if (!bhaktiOn) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.06, ctx.currentTime);
        masterGain.connect(ctx.destination);

        // Soft temple bell chime (one-shot)
        const bell = ctx.createOscillator();
        const bellGain = ctx.createGain();
        bell.type = "sine";
        bell.frequency.setValueAtTime(528, ctx.currentTime); // 528Hz soothing tone
        bellGain.gain.setValueAtTime(0.35, ctx.currentTime);
        bellGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.8);
        bell.connect(bellGain);
        bellGain.connect(masterGain);
        bell.start();
        bell.stop(ctx.currentTime + 2.8);

        // Continuous soft Om/Tanpura drone
        const drone = ctx.createOscillator();
        drone.type = "triangle";
        drone.frequency.setValueAtTime(136.1, ctx.currentTime); // Om frequency
        const droneFilter = ctx.createBiquadFilter();
        droneFilter.type = "lowpass";
        droneFilter.frequency.setValueAtTime(280, ctx.currentTime);
        drone.connect(droneFilter);
        droneFilter.connect(masterGain);
        drone.start();

        audioCtxRef.current = ctx;
        droneOscRef.current = drone;
        gainRef.current = masterGain;
        setBhaktiOn(true);
      } catch (e) {
        console.error("Audio toggle error:", e);
      }
    } else {
      try {
        droneOscRef.current?.stop();
        audioCtxRef.current?.close();
      } catch {}
      audioCtxRef.current = null;
      droneOscRef.current = null;
      gainRef.current = null;
      setBhaktiOn(false);
    }
  }
  const [selectedInterest, setSelectedInterest] = useState("हरिद्वार - ऋषिकेश आध्यात्मिक यात्रा");
  const [cart, setCart] = useState<{id: string; name: string; price: string}[]>([]);
  const [uName, setUName] = useState("");
  const [uPhone, setUPhone] = useState("");
  const [uCity, setUCity] = useState("");
  const [uNotes, setUNotes] = useState("");
  const [dailyShloka, setDailyShloka] = useState({
    shloka: "॥ कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ॥",
    sourceHi: "श्रीमद्भगवद्गीता",
    sourceEn: "BHAGAVAD GITA",
    meaningHi: "आपका अधिकार केवल कर्म करने में है, फल की चिंता में नहीं।",
    meaningEn: "You have a right to perform your prescribed duties, never to the fruits thereof."
  });

  useEffect(() => {
    getDoc(doc(db, "site_config", "daily_shloka"))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          if (d?.shloka) {
            setDailyShloka({
              shloka: d.shloka,
              sourceHi: d.sourceHi || "श्रीमद्भगवद्गीता",
              sourceEn: d.sourceEn || "BHAGAVAD GITA",
              meaningHi: d.meaningHi || "",
              meaningEn: d.meaningEn || "",
            });
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    async function loadLiveContent() {
      try {
        const artSnap = await getDocs(query(collection(db, "articles"), where("status", "==", "published")));
        const liveArts = artSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Article, "id">) }));
        if (liveArts.length > 0) {
          setArticles([...liveArts, ...DEFAULT_ARTICLES]);
        }
      } catch {}

      try {
        const tourSnap = await getDocs(collection(db, "tours"));
        const liveTours = tourSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TourItem, "id">) }));
        if (liveTours.length > 0) {
          setTours([...liveTours, ...DEFAULT_TOURS]);
        }
      } catch {}
    }
    loadLiveContent();
  }, []);

  function sendInquiry(e: React.FormEvent) {
    e.preventDefault();
    const msg =
      `*Namaste | Divya Gyaan Ganga Inquiry*%0A%0A` +
      `👤 *Name:* ${uName}%0A` +
      `📞 *Contact:* ${uPhone}%0A` +
      `🌍 *City/Country:* ${uCity}%0A` +
      `🕉️ *Interest:* ${selectedInterest}%0A` +
      `📝 *Details:* ${uNotes || "N/A"}`;
    window.open(`https://wa.me/919120329548?text=${msg}`, "_blank");
  }

  const isEn = lang === "en";

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#1E1714]">
      {/* Top Strip */}
      <div className="bg-[#120A08] text-[#E8DFD3] text-xs px-6 py-2 border-b border-[#C28E36]/40">
        <div className="max-w-7xl mx-auto flex justify-between items-center flex-wrap gap-2">
          <span className="text-[#F3D599] text-sm">॥ असतो मा सद्गमय • तमसो मा ज्योतिर्गमय ॥</span>
          <div className="inline-flex bg-white/10 border border-[#F3D599]/40 rounded-full p-0.5">
            <button
              onClick={() => setLang("hi")}
              className={`px-3 py-0.5 rounded-full text-xs font-semibold ${
                !isEn ? "bg-[#C84B1C] text-white" : "text-[#D6C9B8]"
              }`}
            >
              हिंदी
            </button>
            <button
              onClick={() => setLang("en")}
              className={`px-3 py-0.5 rounded-full text-xs font-semibold ${
                isEn ? "bg-[#C84B1C] text-white" : "text-[#D6C9B8]"
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur border-b border-[#C28E36]/35">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex justify-between items-center">
          <a href="#" className="flex items-center gap-3">
            <img
              src="/images/logo.webp"
              alt="Divya Gyaan Ganga"
              className="w-11 h-11 rounded-full object-cover border border-[#C28E36] bg-[#160E0C]"
            />
            <div>
              <h1 className="text-xl text-[#160E0C] leading-tight">दिव्य ज्ञान गंगा</h1>
              <span className="text-[11px] tracking-[2.2px] uppercase text-[#C84B1C] font-bold block">
                DIVYA GYAAN GANGA
              </span>
            </div>
          </a>

          <nav className="hidden md:flex gap-7 text-sm font-semibold text-[#1E1714]">
            <a href="#articles" className="hover:text-[#C84B1C]">
              {isEn ? "Articles & Guides" : "धार्मिक लेख एवं गाइड"}
            </a>
            <a href="#shop" className="hover:text-[#F3D599] transition">{isEn ? "Pujan Store" : "पूजन स्टोर"}</a>
            <a href="#tours" className="hover:text-[#C84B1C]">
              {isEn ? "Sacred India Tours" : "आध्यात्मिक भारत यात्रा"}
            </a>
            <a href="#yoga" className="hover:text-[#C84B1C]">
              {isEn ? "Yoga" : "योग एवं साधना"}
            </a>
            <a href="#about" className="hover:text-[#C84B1C]">
              {isEn ? "About Us" : "हमारे बारे में"}
            </a>
            <a href="#inquiry" className="hover:text-[#C84B1C]">
              {isEn ? "Vedic Seva & Inquiry" : "वैदिक सेवा एवं संपर्क"}
            </a>
          </nav>

          <a
            href="#inquiry"
            className="px-4 py-2 rounded-md bg-[#160E0C] hover:bg-[#C84B1C] text-[#FAF6EE] text-xs font-semibold border border-[#C28E36] transition"
          >
            {isEn ? "Plan Your Journey" : "यात्रा / संपर्क"}
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className="relative text-[#FFFDF9] py-20 px-6 border-b-2 border-[#C28E36] bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(18,10,8,0.92) 0%, rgba(18,10,8,0.72) 50%, rgba(18,10,8,0.32) 100%), url('/images/hero-ganga-aarti.webp')",
        }}
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#120A08]/70 border border-[#F3D599]/50 text-[#F3D599] text-xs font-bold tracking-widest uppercase mb-5">
              {isEn
                ? "SANATAN HERITAGE • VEDIC WISDOM • SACRED PILGRIMAGE"
                : "सनातन संस्कृति • वैदिक दर्शन • पावन तीर्थ"}
            </span>
            <h2 className="text-4xl sm:text-5xl leading-tight mb-5">
              {isEn ? (
                <>
                  The Eternal Stream of Sanatan Dharma: From <span className="text-[#F3D599]">Vedic Wisdom</span> to
                  Sacred Pilgrimage
                </>
              ) : (
                <>
                  सनातन धर्म की अविरल धारा: <span className="text-[#F3D599]">वैदिक ज्ञान</span> से पावन तीर्थ यात्रा तक
                </>
              )}
            </h2>
            <p className="text-[#F2E6D5] text-base sm:text-lg mb-8 max-w-2xl">
              {isEn
                ? "Discover timeless philosophy of the Vedas, authentic histories of India's ancient pilgrimage centers, and guided spiritual journeys across Kashi, Haridwar, Rishikesh, and Ayodhya."
                : "वेद-उपनिषदों के कालातीत सिद्धांत, भारत के प्राचीन तीर्थ स्थलों का प्रामाणिक इतिहास, और विश्व भर के जिज्ञासु साधकों के लिए काशी, हरिद्वार, ऋषिकेश व अयोध्या की आध्यात्मिक यात्रा।"}
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="#articles"
                className="px-6 py-3 rounded-md bg-[#C84B1C] hover:bg-[#A63A11] text-white font-bold text-sm border border-[#F3D599]/40"
              >
                {isEn ? "Explore Articles" : "सनातन लेख पढ़ें"}
              </a>
              <a
                href="#tours"
                className="px-6 py-3 rounded-md bg-[#120A08]/60 hover:bg-white/10 text-[#F3D599] font-semibold text-sm border border-[#F3D599]/60"
              >
                {isEn ? "Sacred India Tours" : "तीर्थ यात्रा पैकेज देखें"}
              </a>
            </div>
          </div>

          <aside className="relative overflow-hidden lg:col-span-5 rounded-[64px] bg-[#160E0C] border border-[#F3D599]/40 shadow-2xl min-h-[540px] flex flex-col">
            <img
              src="/images/kedarnath-card.webp"
              alt="Kedarnath Temple"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover object-bottom"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#160E0C]/80 via-[#160E0C]/40 to-transparent"
            />
            <div className="relative z-10 px-8 pt-7 pb-4">
              <div className="font-serif text-center pb-2 mb-3 border-b border-[#F3D599]/35 text-[13px] tracking-wider uppercase text-[#F3D599] font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                {isEn ? "❖ FEATURED EDITORIAL ❖" : "❖ विशेष संपादकीय पाठ ❖"}
              </div>
              <div className="space-y-2.5">
                {articles.slice(0, 3).map((art) => (
                  <div
                    key={art.id}
                    onClick={() => (window.location.href = `/articles/${art.id}`)}
                    className="pb-2.5 border-b border-white/20 last:border-none cursor-pointer group text-center"
                  >
                    <span className="font-serif text-[12px] font-bold text-[#FF9E6D] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                      {isEn ? art.catEn : art.catHi}
                    </span>
                    <h4 className="font-serif text-[15px] font-bold text-white group-hover:text-[#F3D599] transition mt-0.5 leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                      {isEn ? art.titleEn : art.titleHi}
                    </h4>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Articles Section */}
      {/* Daily Engagement Strip: Panchang & Shloka */}
      <section id="daily-panchang-strip" className="bg-[#160E0C] text-[#FAF6EE] border-y border-[#C28E36]/60">
        <div className="max-w-7xl mx-auto px-6 py-5 grid md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#C28E36]/30 pb-3 md:pb-0 md:pr-5">
            <p className="text-[11px] tracking-normal text-[#E6BE6C] font-semibold">
              {!isEn ? "आज का पावन पंचांग" : "TODAY’S SACRED PANCHANG"}
            </p>
            <p className="text-sm font-semibold mt-1 text-[#FFFDF9]">
              {new Date().toLocaleDateString(!isEn ? "hi-IN" : "en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="text-xs text-[#CFC3B4] mt-0.5">
              {!isEn
                ? "मार्गशीर्ष • ब्रह्म मुहूर्त प्रातः 5:15 | अभिजीत 11:55–12:37"
                : "Haridwar Standard • Brahma Muhurta 5:15 AM | Abhijit 11:55–12:37"}
            </p>
          </div>

          <div className="md:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6BE6C] font-semibold">
              {!isEn
                ? `आज का दिव्य श्लोक (${dailyShloka.sourceHi})`
                : `DAILY SHLOKA (${dailyShloka.sourceEn})`}
            </p>
            <p className="text-sm sm:text-base font-medium tracking-normal leading-relaxed text-[#F3D599] mt-1">
              {dailyShloka.shloka
                .replace(/त्ा/g, "दा")
                .replace(/्([ा-ौ])/g, " $1")}
            </p>
            <p className="text-xs text-[#E8DFD1] mt-0.5">
              {!isEn ? dailyShloka.meaningHi : dailyShloka.meaningEn}
            </p>
          </div>

          <div className="md:col-span-2 flex md:justify-end">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `${dailyShloka.shloka}\n${!isEn ? dailyShloka.meaningHi : dailyShloka.meaningEn}\n- Divya Gyaan Ganga`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-full border border-[#C28E36] text-[#F3D599] hover:bg-[#C28E36] hover:text-[#160E0C] transition text-xs font-bold whitespace-nowrap"
            >
              {!isEn ? "WhatsApp शेयर" : "Share Shloka"}
            </a>
          </div>
        </div>
      </section>

      <section id="articles" className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C84B1C]">
            {isEn ? "LATEST ESSAYS & GUIDES" : "ताज़ा लेख व तीर्थ गाइड"}
          </span>
          <h3 className="text-3xl sm:text-4xl text-[#160E0C] mt-1 font-serif">
            {isEn ? "Sanatan Essays & Pilgrimage Guides" : "धार्मिक ज्ञान एवं सांस्कृतिक लेख"}
          </h3>
          <div className="flex items-center justify-center gap-3 mt-3 text-[#C28E36] text-xs">
            <span className="h-px w-12 bg-[#C28E36]/50" />
            <span>ॐ</span>
            <span className="h-px w-12 bg-[#C28E36]/50" />
          </div>
        </div>

        {/* Category Filter Pills */}
        {(() => {
          const cats = Array.from(
            new Map(
              articles.map((a) => [isEn ? a.catEn : a.catHi, isEn ? a.catEn : a.catHi])
            ).values()
          );
          const filtered =
            selectedCat === "all"
              ? articles
              : articles.filter((a) => (isEn ? a.catEn : a.catHi) === selectedCat);
          const featured = filtered[0];
          const sideList = filtered.slice(1, 4);
          const rest = filtered.slice(4);

          return (
            <>
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
                <button
                  onClick={() => setSelectedCat("all")}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold border transition ${
                    selectedCat === "all"
                      ? "bg-[#160E0C] text-[#F3D599] border-[#160E0C]"
                      : "bg-[#FFFDF9] text-[#5A4D45] border-[#C28E36]/40 hover:border-[#C28E36]"
                  }`}
                >
                  {isEn ? "All Essays" : "सभी लेख"}
                </button>
                {cats.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedCat(c)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold border transition ${
                      selectedCat === c
                        ? "bg-[#160E0C] text-[#F3D599] border-[#160E0C]"
                        : "bg-[#FFFDF9] text-[#5A4D45] border-[#C28E36]/40 hover:border-[#C28E36]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              {/* Featured Latest Article + Auto-Adjustable Animated Grid */}
              <div key={selectedCat} className="space-y-8">
                {filtered[0] && (
                  <article
                    onClick={() => (window.location.href = `/articles/${filtered[0].id}`)}
                    className="dgg-fade-up grid grid-cols-1 lg:grid-cols-12 bg-[#FFFDF9] border border-[#C28E36]/45 rounded-3xl overflow-hidden cursor-pointer hover:shadow-2xl hover:border-[#C28E36] transition-all duration-500 group"
                  >
                    <div className="lg:col-span-7 relative overflow-hidden aspect-[16/10] lg:aspect-auto lg:min-h-[360px] bg-[#160E0C]">
                      <img
                        src={filtered[0].cover}
                        alt={isEn ? filtered[0].titleEn : filtered[0].titleHi}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <span className="absolute top-4 left-4 inline-flex items-center gap-2 bg-[#160E0C]/90 text-[#F3D599] text-[11px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-[#C28E36]/60 backdrop-blur-sm">
                        <span className="w-2 h-2 rounded-full bg-[#FF9E6D] animate-pulse" />
                        {isEn ? "Latest Article" : "नवीनतम लेख"}
                      </span>
                    </div>
                    <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between">
                      <div>
                        <div className="font-serif text-xs font-bold text-[#C84B1C] uppercase tracking-wider mb-3">
                          {isEn ? filtered[0].catEn : filtered[0].catHi}
                        </div>
                        <h4 className="font-serif text-2xl sm:text-3xl font-bold text-[#160E0C] mb-4 leading-snug group-hover:text-[#C84B1C] transition-colors duration-300">
                          {isEn ? filtered[0].titleEn : filtered[0].titleHi}
                        </h4>
                        <p className="text-sm sm:text-[15px] text-[#5A4D45] line-clamp-4 leading-relaxed">
                          {isEn ? filtered[0].bodyEn : filtered[0].bodyHi}
                        </p>
                      </div>
                      <div className="mt-7 pt-4 border-t border-[#C28E36]/25 flex items-center justify-between text-sm font-bold text-[#C84B1C]">
                        <span>{isEn ? "Read Full Essay" : "पूरा लेख पढ़ें"}</span>
                        <span className="inline-block transform group-hover:translate-x-1.5 transition-transform duration-300">→</span>
                      </div>
                    </div>
                  </article>
                )}

                {filtered.length > 1 && (() => {
                  const restItems = filtered.slice(1);
                  const total = restItems.length;
                  const remainder = total % 3;

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-stretch">
                      {restItems.map((art, idx) => {
                        const isLastRow = remainder !== 0 && idx >= total - remainder;
                        const spanClass =
                          total === 1
                            ? "md:col-span-2 lg:col-span-6"
                            : isLastRow && remainder === 2
                            ? "lg:col-span-3"
                            : isLastRow && remainder === 1
                            ? "md:col-span-2 lg:col-span-6"
                            : "lg:col-span-2";

                        const isWide =
                          (total === 1) || (isLastRow && remainder === 1);

                        return (
                          <article
                            key={art.id}
                            onClick={() => (window.location.href = `/articles/${art.id}`)}
                            style={{ animationDelay: `${(idx + 1) * 100}ms` }}
                            className={`${spanClass} dgg-fade-up bg-[#FFFDF9] border border-[#C28E36]/40 rounded-2xl overflow-hidden flex ${
                              isWide ? "flex-col lg:flex-row" : "flex-col"
                            } cursor-pointer hover:shadow-xl hover:-translate-y-1.5 hover:border-[#C28E36] transition-all duration-300 group h-full`}
                          >
                            <div
                              className={`relative overflow-hidden bg-[#160E0C] ${
                                isWide
                                  ? "aspect-video lg:aspect-auto lg:w-1/2 lg:min-h-[260px]"
                                  : "aspect-video w-full"
                              }`}
                            >
                              <img
                                src={art.cover}
                                alt={isEn ? art.titleEn : art.titleHi}
                                className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out ${
                                  isWide
                                    ? "border-b-2 lg:border-b-0 lg:border-r-2 border-[#C28E36]"
                                    : "border-b-2 border-[#C28E36]"
                                }`}
                              />
                            </div>
                            <div
                              className={`p-5 ${
                                isWide ? "lg:p-8 lg:w-1/2" : ""
                              } flex flex-col flex-1 justify-between`}
                            >
                              <div>
                                <div className="font-serif text-[11px] font-bold text-[#C84B1C] uppercase tracking-wide mb-2">
                                  {isEn ? art.catEn : art.catHi}
                                </div>
                                <h4
                                  className={`font-serif ${
                                    isWide ? "text-xl sm:text-2xl" : "text-lg"
                                  } font-bold text-[#160E0C] mb-2 leading-snug group-hover:text-[#C84B1C] transition-colors line-clamp-2`}
                                >
                                  {isEn ? art.titleEn : art.titleHi}
                                </h4>
                                <p className="text-xs sm:text-sm text-[#5A4D45] line-clamp-3 leading-relaxed">
                                  {isEn ? art.bodyEn : art.bodyHi}
                                </p>
                              </div>
                              <div className="mt-4 pt-3 border-t border-[#C28E36]/20 flex items-center justify-between text-xs sm:text-sm font-bold text-[#C84B1C]">
                                <span>{isEn ? "Read Full Essay" : "पूरा लेख पढ़ें"}</span>
                                <span className="inline-block transform group-hover:translate-x-1.5 transition-transform duration-300">→</span>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </>
          );
        })()}
      </section>

      {/* Sacred Tours Section */}
      <section id="tours" className="bg-[#160E0C] text-[#FAF6EE] py-16 px-6 border-y-2 border-[#C28E36]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold tracking-widest uppercase text-[#F3D599]">
              {isEn ? "CURATED SPIRITUAL JOURNEYS" : "अंतरराष्ट्रीय एवं भारतीय तीर्थ पर्यटन"}
            </span>
            <h3 className="text-3xl sm:text-4xl text-white mt-1">
              {isEn ? "Sacred India Spiritual & Heritage Tours" : "पावन भारत आध्यात्मिक यात्रा"}
            </h3>
            <div id="tours-om-divider" className="flex items-center justify-center gap-3 mt-4 text-[#F3D599] text-xs">
              <span className="h-px w-12 bg-[#F3D599]/40" />
              <span>ॐ</span>
              <span className="h-px w-12 bg-[#F3D599]/40" />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {tours.map((t) => (
              <div
                key={t.id}
                className="bg-white/5 border border-[#F3D599]/40 hover:border-[#F3D599] rounded-t-[110px] rounded-b-2xl overflow-hidden flex flex-col justify-between transition duration-300 group shadow-lg"
              >
                <div>
                  <img
                    src={t.img}
                    alt={isEn ? t.titleEn : t.titleHi}
                    className="w-full h-56 object-cover border-b-2 border-[#C28E36] group-hover:scale-[1.03] transition duration-500"
                  />
                  <div className="p-6">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#C84B1C]/30 border border-[#C84B1C] text-[#FFAE8A] text-xs font-bold mb-3">
                      {isEn ? t.durEn : t.durHi}
                    </span>
                    <h4 className="text-2xl text-[#F3D599] mb-2">{isEn ? t.titleEn : t.titleHi}</h4>
                    <p className="text-sm text-[#D8CEC0] mb-4">{isEn ? t.descEn : t.descHi}</p>
                    <ul className="space-y-1.5 text-xs text-[#FAF6EE]">
                      {(isEn ? t.ptsEn : t.ptsHi)
                        .split(",")
                        .map((pt, i) => (
                          <li key={i}>• {pt.trim()}</li>
                        ))}
                    </ul>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <a
                    href="#inquiry"
                    onClick={() => setSelectedInterest(t.titleEn)}
                    className="block text-center w-full py-3 rounded-lg bg-[#C84B1C] hover:bg-[#A63A11] text-white font-semibold text-sm transition"
                  >
                    {isEn ? "Request Itinerary & Pricing" : "यात्रा कार्यक्रम व शुल्क पूछें"}
                  </a>
                  <p className="text-center text-[11px] text-[#F3D599]/80 mt-2.5">
                    {isEn ? "Custom family & senior-citizen friendly plans" : "परिवार व वरिष्ठ नागरिकों के लिए अनुकूलित व्यवस्था"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Inquiry Form */}
      {/* Divya Pujan Store (#shop) */}
      <section id="shop" className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C84B1C]">
            {isEn ? "DIVYA PRASAD & PUJAN STORE" : "दिव्य प्रसाद एवं पूजन स्टोर"}
          </span>
          <h3 className="text-3xl sm:text-4xl text-[#160E0C] mt-1 font-serif">
            {isEn ? "Sacred Essentials Delivered to Your Home" : "पवित्र गंगाजल, रुद्राक्ष एवं सिद्ध यंत्र"}
          </h3>
          <div className="flex items-center justify-center gap-3 mt-3 text-[#C28E36] text-xs">
            <span className="h-px w-12 bg-[#C28E36]/50" />
            <span>ॐ</span>
            <span className="h-px w-12 bg-[#C28E36]/50" />
          </div>
          <p className="text-xs sm:text-sm text-[#5A4D45] mt-3">
            {isEn
              ? "Authentic, energized spiritual items sourced directly from Haridwar. Order directly on WhatsApp."
              : "हरिद्वार से सीधी डिलीवरी — शुद्ध, प्रमाणित एवं अभिमंत्रित पूजन सामग्री सीधे WhatsApp पर ऑर्डर करें।"}
          </p>
        </div>

        {(() => {
          const shopItems = [
            {
              id: "navgrah-yantra",
              emoji: "🔯", img: "/shop/navgrah-yantra.png", grad: "from-[#5A1E12] via-[#8F3518] to-[#2B0E08]",
              cat: "yantra",
              catHi: "यंत्र व मूर्ति",
              catEn: "Yantra & Murti",
              badgeHi: "अभिमंत्रित ताम्र",
              badgeEn: "Energized Copper",
              nameHi: "अभिमंत्रित ताम्र नवग्रह यंत्र (3x3 इंच)",
              nameEn: "Energized Copper Navgrah Yantra (3x3 Inch)",
              descHi: "सभी नौ ग्रहों की शांति, सकारात्मक ऊर्जा और जीवन की बाधाओं के निवारण हेतु शुद्ध तांबे पर निर्मित।",
              descEn: "Pure copper plate etched with sacred Navgrah geometry for planetary peace and positive energy.",
              price: "₹599",
              mrp: "₹999",
            },
            {
              id: "navgrah-murti-set",
              emoji: "🕉️", img: "/shop/navgrah-murti.png", grad: "from-[#3B2610] via-[#6B4419] to-[#1D1207]",
              cat: "yantra",
              catHi: "यंत्र व मूर्ति",
              catEn: "Yantra & Murti",
              badgeHi: "संपूर्ण 9 ग्रह सेट",
              badgeEn: "Complete 9-Idol Set",
              nameHi: "संपूर्ण नवग्रह मूर्ति सेट (9 ग्रह प्रतिमाएं)",
              nameEn: "Complete Navgrah Murti Set (9 Sacred Idols)",
              descHi: "घर के मंदिर और नवग्रह शांति पूजन के लिए सूक्ष्म कारीगरी से निर्मित नौ ग्रहों का संपूर्ण सेट।",
              descEn: "Finely crafted set of nine sacred planetary idols for home temple worship and Navgrah shanti.",
              price: "₹1,699",
              mrp: "₹2,499",
            },
            {
              id: "sfatik-shree-yantra",
              emoji: "💎", img: "/shop/sfatik-shree-yantra.png", grad: "from-[#4A1219] via-[#7A212C] to-[#22070B]",
              cat: "yantra",
              catHi: "यंत्र व मूर्ति",
              catEn: "Yantra & Murti",
              badgeHi: "प्राकृतिक स्फटिक",
              badgeEn: "Natural Quartz Crystal",
              nameHi: "शुद्ध प्राकृतिक स्फटिक श्री यंत्र (अभिमंत्रित)",
              nameEn: "Natural Crystal Sfatik Shree Yantra (Energized)",
              descHi: "सुख-समृद्धि, लक्ष्मी कृपा और वास्तु दोष निवारण के लिए प्रमाणित प्राकृतिक स्फटिक से निर्मित।",
              descEn: "Authentic natural quartz crystal Shree Yantra for prosperity, abundance, and Vastu harmony.",
              price: "₹1,799",
              mrp: "₹2,799",
            },
            {
              id: "gangajal-2l",
              emoji: "💧", img: "/shop/gangajal.png", grad: "from-[#0F3D5E] via-[#1B5E7A] to-[#0B2436]",
              cat: "gangajal",
              catHi: "गंगाजल",
              catEn: "Gangajal",
              badgeHi: "हर की पौड़ी, हरिद्वार",
              badgeEn: "Har Ki Pauri Origin",
              nameHi: "शुद्ध हरिद्वार गंगाजल (हर की पौड़ी)",
              nameEn: "Original Haridwar Gangajal (Har Ki Pauri)",
              descHi: "बिना किसी मिलावट के सीधे हर की पौड़ी से भरा गया पवित्र गंगाजल — गृह प्रवेश व नित्य पूजा हेतु।",
              descEn: "Untouched, pure holy water filled directly from Har Ki Pauri for daily rituals & ceremonies.",
              price: "₹199",
              mrp: "₹299",
            },
            {
              id: "rudraksha-mala",
              emoji: "📿", img: "/shop/rudraksha-5mukhi.png", grad: "from-[#3E1F14] via-[#6B341E] to-[#1F0F0A]",
              cat: "rudraksha",
              catHi: "रुद्राक्ष व माला",
              catEn: "Rudraksha",
              badgeHi: "लैब सर्टिफ़ाइड",
              badgeEn: "Lab Certified",
              nameHi: "5 मुखी नेपाली रुद्राक्ष माला (108+1 दाने)",
              nameEn: "Original Nepali 5 Mukhi Rudraksha Mala",
              descHi: "दैनिक जप, ध्यान और मानसिक शांति के लिए प्राकृतिक व बिना कोटिंग वाली नेपाली रुद्राक्ष माला।",
              descEn: "Natural, untreated 108+1 beads mala from Nepal for daily japa, meditation & wearing.",
              price: "₹1,199",
              mrp: "₹1,799",
            },
            {
              id: "shree-yantra",
              emoji: "✡️", img: "/shop/shree-yantra.png", grad: "from-[#5A3E0E] via-[#8F6518] to-[#2B1D06]",
              cat: "yantra",
              catHi: "सिद्ध यंत्र",
              catEn: "Siddh Yantra",
              badgeHi: "अभिमंत्रित",
              badgeEn: "Energized",
              nameHi: "ताँबा-पीतल श्री यंत्र (3×3 इंच)",
              nameEn: "Copper & Brass Shree Yantra (3×3 in)",
              descHi: "धन-समृद्धि, व्यापार वृद्धि और वास्तु दोष निवारण के लिए घर या ऑफिस के मंदिर हेतु।",
              descEn: "Sacred geometry yantra for prosperity, positive energy, and Vastu harmony.",
              price: "₹299",
              mrp: "₹499",
            },
            {
              id: "hanuman-yantra",
              emoji: "🚩", img: "/shop/hanuman-yantra.png", grad: "from-[#6E210C] via-[#9E3416] to-[#2F0D05]",
              cat: "yantra",
              catHi: "सिद्ध यंत्र",
              catEn: "Siddh Yantra",
              badgeHi: "अभिमंत्रित",
              badgeEn: "Energized",
              nameHi: "पंचमुखी हनुमान यंत्र (ताँबा प्लेट)",
              nameEn: "Panchmukhi Hanuman Yantra (Copper)",
              descHi: "साहस, सुरक्षा और नकारात्मक ऊर्जा से बचाव के लिए शुद्ध ताँबे में निर्मित वैदिक यंत्र।",
              descEn: "Pure copper Vedic yantra crafted for strength, courage, and protection.",
              price: "₹599",
              mrp: "₹899",
            },
            {
              id: "puja-thali",
              emoji: "🪔", img: "/shop/puja-thali.png", grad: "from-[#4A320C] via-[#7A5314] to-[#241805]",
              cat: "samagri",
              catHi: "पूजन सामग्री व थाली",
              catEn: "Puja Samagri",
              badgeHi: "प्रीमियम सेट",
              badgeEn: "Premium Set",
              nameHi: "शुद्ध पीतल पूजा थाली सेट (दीया व कटोरी सहित)",
              nameEn: "Pure Brass Puja Thali Set with Diya",
              descHi: "हल्दी-कुमकुम कटोरी, अगरबत्ती स्टैंड और दीये के साथ — गृह प्रवेश व उपहार के लिए उत्तम।",
              descEn: "Complete brass thali with haldi-kumkum bowls, incense stand & diya. Ideal for gifting.",
              price: "₹1,155",
              mrp: "₹1,599",
            },
            {
              id: "rudraksha-8mukhi",
              emoji: "🕉️", img: "/shop/rudraksha-8mukhi.png", grad: "from-[#2D1B2E] via-[#54324E] to-[#160D17]",
              cat: "rudraksha",
              catHi: "रुद्राक्ष व माला",
              catEn: "Rudraksha",
              badgeHi: "श्री गणेश कृपा",
              badgeEn: "Blessed",
              nameHi: "8 मुखी नेपाली रुद्राक्ष माला (108+1 दाने)",
              nameEn: "Nepali 8 Mukhi Rudraksha Mala",
              descHi: "विघ्न-बाधाओं को दूर करने और कार्यों में स्थिरता व सफलता के लिए विशेष नेपाली माला।",
              descEn: "Traditionally associated with Lord Ganesha for removing obstacles and gaining stability.",
              price: "₹1,499",
              mrp: "₹2,199",
            },
          ];

          const shopTabs = [
            { id: "all", hi: "सभी उत्पाद", en: "All Items" },
            { id: "gangajal", hi: "गंगाजल", en: "Gangajal" },
            { id: "rudraksha", hi: "रुद्राक्ष व माला", en: "Rudraksha" },
            { id: "yantra", hi: "सिद्ध यंत्र", en: "Siddh Yantra" },
            { id: "samagri", hi: "पूजन सामग्री व थाली", en: "Puja Thali" },
          ];

          const visible = shopCat === "all" ? shopItems : shopItems.filter((i) => i.cat === shopCat);

          return (
            <>
              <div className="max-w-xl mx-auto mb-6 px-4 py-2 rounded-full bg-[#160E0C] border border-[#C28E36] text-center shadow-sm">
                <p className="text-xs font-bold text-[#F3D599]">
                  {isEn
                    ? "🚚 Free Delivery across India on orders of ₹999+ (Below ₹999: shipping as per pincode)"
                    : "🚚 ₹999+ के ऑर्डर पर भारत भर में फ्री डिलीवरी • ₹999 से कम पर शुल्क पिनकोड के अनुसार"}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
                {shopTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setShopCat(tab.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      shopCat === tab.id
                        ? "bg-[#160E0C] text-[#F3D599] border-[#160E0C]"
                        : "bg-[#FFFDF9] text-[#5A4D45] border-[#C28E36]/40 hover:border-[#C28E36]"
                    }`}
                  >
                    {isEn ? tab.en : tab.hi}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visible.map((item) => {
                  const isGanga = item.id === "gangajal-2l";
                  const gangaSizes = [
                    { key: "500ml", hi: "500 ml", en: "500 ml", price: "₹99", mrp: "₹149" },
                    { key: "1L", hi: "1 लीटर", en: "1 Ltr", price: "₹149", mrp: "₹219" },
                    { key: "2L", hi: "2 लीटर", en: "2 Ltr", price: "₹249", mrp: "₹349" },
                    { key: "5L", hi: "5 लीटर", en: "5 Ltr", price: "₹549", mrp: "₹749" },
                  ];
                  const activeGanga = isGanga ? (gangaSizes.find((s) => s.key === gangaSize) || gangaSizes[2]) : null;
                  const displayPrice = activeGanga ? activeGanga.price : item.price;
                  const displayMrp = activeGanga ? activeGanga.mrp : item.mrp;
                  const waItemName = activeGanga ? `${item.nameHi} - ${activeGanga.hi}` : item.nameHi;
                  const waText = encodeURIComponent(
                    `नमस्ते! मुझे दिव्य ज्ञान गंगा स्टोर से "${waItemName}" (${displayPrice}) ऑर्डर करना है। कृपया उपलब्धता व डिलीवरी जानकारी दें।`
                  );
                  return (
                    <div
                      key={item.id}
                      className="bg-[#FFFDF9] border border-[#C28E36]/45 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-lg hover:-translate-y-1 hover:border-[#C28E36] transition duration-300 group"
                    >
                      <div>
                        {/* Visual Product Frame (Ready for real photos) */}
                        <div className={`relative h-44 w-full bg-gradient-to-br ${item.grad} flex items-center justify-center overflow-hidden border-b-2 border-[#C28E36]/60`}>
                          {item.img ? (
                            <img src={item.img} alt={isEn ? item.nameEn : item.nameHi} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                          ) : (
                            <>
                              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(243,213,153,0.18)_0%,_transparent_68%)]" />
                              <div className="w-24 h-24 rounded-full border border-[#F3D599]/35 bg-white/5 backdrop-blur-[1px] flex items-center justify-center shadow-inner group-hover:scale-110 transition duration-500">
                                <span className="text-5xl drop-shadow-md">{item.emoji}</span>
                              </div>
                            </>
                          )}
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#160E0C]/85 backdrop-blur text-[#F3D599] text-[10px] font-bold uppercase tracking-wider border border-[#C28E36]/50">
                            {isEn ? item.catEn : item.catHi}
                          </span>
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FAF6EE]/95 text-[#160E0C] text-[10px] font-bold shadow-sm">
                            {isEn ? item.badgeEn : item.badgeHi}
                          </span>
                        </div>
                        <div className="p-5 pb-0">
                        <h4 className="text-lg font-serif font-bold text-[#160E0C] leading-snug">
                          {isEn ? item.nameEn : item.nameHi}
                        </h4>
                        <p className="text-xs text-[#5A4D45] mt-2 leading-relaxed">
                          {isEn ? item.descEn : item.descHi}
                        </p>
                        {isGanga && (
                          <div className="flex flex-wrap gap-2 mt-3.5">
                            {gangaSizes.map((s) => (
                              <button
                                key={s.key}
                                type="button"
                                onClick={() => setGangaSize(s.key)}
                                className={`px-3 py-1 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                                  gangaSize === s.key
                                    ? "bg-[#160E0C] text-[#F3D599] border-[#160E0C]"
                                    : "bg-white text-[#5A4D45] border-[#C28E36]/40 hover:border-[#C28E36]"
                                }`}
                              >
                                {isEn ? s.en : s.hi}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      </div>
                      <div className="p-5 pt-4 mt-4 border-t border-[#C28E36]/25 flex items-center justify-between gap-3">
                        <div>
                          <span className="text-xl font-bold text-[#160E0C]">{displayPrice}</span>
                          <span className="text-xs text-[#8C7B6B] line-through ml-2">{displayMrp}</span>
                          <p className="text-[10px] text-[#8C7B6B] mt-0.5">
                            {isEn ? "+ Shipping as per pincode" : "+ डिलीवरी शुल्क पिनकोड के अनुसार"}
                          </p>
                        </div>
                        {(() => {
                          const itemKey = isGanga ? `${item.id}-${gangaSize}` : item.id;
                          const itemLabel = isGanga
                            ? `${isEn ? item.nameEn : item.nameHi} (${gangaSize})`
                            : (isEn ? item.nameEn : item.nameHi);
                          const inCart = cart.some((c) => c.id === itemKey);
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                if (inCart) {
                                  setCart(cart.filter((c) => c.id !== itemKey));
                                } else {
                                  setCart([...cart, { id: itemKey, name: itemLabel, price: displayPrice }]);
                                }
                              }}
                              className={`px-4 py-2 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                                inCart
                                  ? "bg-[#160E0C] text-[#F3D599] border border-[#C28E36]"
                                  : "bg-[#C84B1C] hover:bg-[#A63A11] text-white"
                              }`}
                            >
                              {inCart
                                ? (isEn ? "Added ✓" : "लिस्ट में जुड़ा ✓")
                                : (isEn ? "+ Add to List" : "+ लिस्ट में जोड़ें")}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
              {cart.length > 0 && (
                <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-xl bg-[#160E0C] text-[#FAF6EE] border-2 border-[#C28E36] rounded-2xl px-5 py-3.5 shadow-2xl flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#F3D599] font-bold">
                      {isEn ? `${cart.length} item(s) in your list` : `आपकी लिस्ट में ${cart.length} सामग्री`}
                    </p>
                    <p className="text-[11px] text-[#CFC3B4] truncate max-w-[210px] sm:max-w-[300px]">
                      {cart.map((c) => c.name).join(", ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setCart([])}
                      className="text-[11px] text-[#CFC3B4] hover:text-white underline cursor-pointer"
                    >
                      {isEn ? "Clear" : "हटाएं"}
                    </button>
                    <a
                      href={`https://wa.me/919120329548?text=${encodeURIComponent(
                        (isEn
                          ? "Namaste! I would like to order these items from Divya Gyaan Ganga:\n\n"
                          : "नमस्ते! मैं दिव्य ज्ञान गंगा से निम्नलिखित सामग्री ऑर्डर करना चाहता/चाहती हूँ:\n\n") +
                        cart.map((c, i) => `${i + 1}. ${c.name} — ${c.price}`).join("\n") +
                        (isEn ? "\n\nPlease share total with shipping." : "\n\nकृपया डिलीवरी शुल्क सहित कुल राशि बताएं।")
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-[#0B1F12] text-xs font-bold whitespace-nowrap transition"
                    >
                      {isEn ? "Order All on WhatsApp →" : "WhatsApp पर ऑर्डर करें →"}
                    </a>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </section>

      {/* Trust Signals & Pilgrim Testimonials */}
      <section id="trust-signals-section" className="max-w-7xl mx-auto px-6 pt-12 pb-6">
        <div className="grid sm:grid-cols-3 gap-5 mb-12">
          <div className="bg-[#FFFDF9] border border-[#C28E36]/40 rounded-2xl p-6 text-center shadow-sm">
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#C84B1C]">500+</p>
            <p className="text-xs font-bold uppercase tracking-wider text-[#160E0C] mt-1">
              {isEn ? "Trusted Devotees & Pilgrims" : "श्रद्धालुओं का अटूट भरोसा"}
            </p>
          </div>
          <div className="bg-[#FFFDF9] border border-[#C28E36]/40 rounded-2xl p-6 text-center shadow-sm">
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#C84B1C]">100%</p>
            <p className="text-xs font-bold uppercase tracking-wider text-[#160E0C] mt-1">
              {isEn ? "Authentic Vedic Research" : "प्रमाणिक वैदिक विद्वानों द्वारा शोध"}
            </p>
          </div>
          <div className="bg-[#FFFDF9] border border-[#C28E36]/40 rounded-2xl p-6 text-center shadow-sm">
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#C84B1C]">7 AM – 10 PM</p>
            <p className="text-xs font-bold uppercase tracking-wider text-[#160E0C] mt-1">
              {isEn ? "Sacred Yatra Guidance" : "तीर्थ यात्रा मार्गदर्शन एवं सेवा"}
            </p>
          </div>
        </div>

        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C84B1C]">
            {isEn ? "DEVOTEE EXPERIENCES" : "श्रद्धालुओं के अनुभव"}
          </span>
          <h3 className="text-2xl sm:text-3xl font-serif text-[#160E0C] mt-1">
            {isEn ? "Words from Our Spiritual Community" : "यात्रियों एवं पाठकों के विचार"}
          </h3>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              quoteHi: "“हरिद्वार हर की पौड़ी से मंगाया गया गंगाजल और 5 मुखी रुद्राक्ष माला बिल्कुल शुद्ध और अच्छी पैकिंग में मिली। गृह प्रवेश पूजन में बड़ा आनंद आया।”",
              quoteEn: "“The Gangajal from Har Ki Pauri and 5 Mukhi Rudraksha Mala arrived pure and well-packed. It made our Griha Pravesh puja truly special.”",
              nameHi: "राजेश शर्मा",
              nameEn: "Rajesh Sharma",
              cityHi: "लखनऊ",
              cityEn: "Lucknow",
              tagHi: "गंगाजल एवं रुद्राक्ष",
              tagEn: "Gangajal & Rudraksha",
            },
            {
              quoteHi: "“यहाँ के एकादशी और व्रत से जुड़े लेख बेहद प्रमाणिक और सरल भाषा में होते हैं। मैं रोज़ सुबह श्लोक पढ़ती हूँ।”",
              quoteEn: "“The articles on Ekadashi and sacred fasts are authentic and easy to understand. I read the daily shloka every morning.”",
              nameHi: "अनिता वर्मा",
              nameEn: "Anita Verma",
              cityHi: "वाराणसी",
              cityEn: "Varanasi",
              tagHi: "नियमित पाठक",
              tagEn: "Regular Reader",
            },
            {
              quoteHi: "“परिवार के साथ ऋषिकेश और हरिद्वार की आध्यात्मिक यात्रा बहुत व्यवस्थित रही। दर्शन से लेकर रुकने तक पूरी टीम का व्यवहार अत्यंत विनम्र था।”",
              quoteEn: "“Our family pilgrimage to Rishikesh and Haridwar was very well organized. From darshan to stay, the entire team was deeply courteous.”",
              nameHi: "डॉ. सुरेश तिवारी",
              nameEn: "Dr. Suresh Tiwari",
              cityHi: "गोरखपुर",
              cityEn: "Gorakhpur",
              tagHi: "परिवार तीर्थ यात्रा",
              tagEn: "Family Pilgrimage",
            },
          ].map((item, idx) => (
            <div key={idx} className="bg-[#FFFDF9] border border-[#C28E36]/35 rounded-2xl p-6 flex flex-col justify-between shadow-sm hover:shadow-md transition">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[#C28E36] text-xs tracking-widest">★★★★★</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3D599]/35 text-[#8F6518] text-[10px] font-bold">
                    {isEn ? item.tagEn : item.tagHi}
                  </span>
                </div>
                <p className="text-sm text-[#5A4D45] leading-relaxed italic">
                  {isEn ? item.quoteEn : item.quoteHi}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#C28E36]/25 flex items-center justify-between">
                <span className="text-sm font-bold text-[#160E0C]">
                  {isEn ? item.nameEn : item.nameHi}
                </span>
                <span className="text-xs text-[#C84B1C] font-semibold">
                  {isEn ? item.cityEn : item.cityHi}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Yoga & Wellness Section */}
      <section
        id="yoga"
        className="relative overflow-hidden bg-gradient-to-b from-[#FAF6EE] via-[#F4ECDC] to-[#FAF6EE] py-20 px-6 border-t border-[#C28E36]/35"
      >
        {/* Subtle decorative aura */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[680px] h-[320px] rounded-full bg-[#C28E36]/12 blur-3xl" />

        <div className="relative max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#160E0C] text-[#F3D599] text-[11px] font-bold tracking-wider uppercase border border-[#C28E36]/60 shadow-sm">
              <span>ॐ</span>
              {isEn ? "HIMALAYAN YOGA & WELLNESS" : "प्राचीन योग, प्राणायाम एवं ध्यान"}
            </span>
            <h2 className="text-3xl sm:text-5xl font-serif text-[#160E0C] mt-4 leading-tight">
              {isEn ? "Balance Body, Mind & Soul" : "शरीर, मन और आत्मा का दिव्य संतुलन"}
            </h2>
            <p className="text-sm sm:text-base text-[#4A3B32] mt-3 leading-relaxed">
              {isEn
                ? "Daily traditional yoga, pranayama, and guided meditation rooted in authentic Sanatan wisdom—read guides or join our live batches."
                : "प्राचीन सनातन परंपरा पर आधारित दैनिक योगाभ्यास, प्राणायाम और ध्यान साधना—विस्तृत लेख पढ़ें या हमारी लाइव कक्षाओं से जुड़ें।"}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-7">
            {/* Card 1 */}
            <div className="group bg-white rounded-2xl overflow-hidden border border-[#C28E36]/40 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className="relative h-48 overflow-hidden bg-[#160E0C] border-b-2 border-[#C28E36]">
                <img
                  src="/images/yoga-surya.webp"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/images/tour-haridwar.webp"; }}
                  alt={isEn ? "Hatha Yoga & Surya Namaskar" : "हठ योग एवं सूर्य नमस्कार"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#160E0C]/75 via-transparent to-transparent" />
                <span className="absolute bottom-3 right-3 text-[11px] font-semibold px-3 py-1 rounded-full bg-[#160E0C]/80 text-[#F3D599] border border-[#C28E36]/60 backdrop-blur-sm">
                  {isEn ? "45 Min • Beginner" : "45 मिनट • शुरुआती"}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-serif font-bold text-[#160E0C]">
                  {isEn ? "Hatha & Surya Namaskar" : "हठ योग एवं सूर्य नमस्कार"}
                </h3>
                <p className="text-sm text-[#4A3B32] mt-2 leading-relaxed">
                  {isEn
                    ? "Strengthen your spine, boost immunity, and awaken morning energy with classical postures."
                    : "शरीर की लचक, रोग-प्रतिरोधक क्षमता और प्रातःकालीन ऊर्जा के लिए शास्त्रीय आसनों का अभ्यास।"}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#3D2E25]">
                  <li>✓ {isEn ? "12-step Surya Namaskar flow" : "12 चरण सूर्य नमस्कार अभ्यास"}</li>
                  <li>✓ {isEn ? "Back pain & posture relief" : "कमर दर्द एवं शरीर संतुलन"}</li>
                </ul>
                <a
                  href="/articles/LDjDYZSsbEnCF3n2VQov"
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#C84B1C] group-hover:translate-x-1 transition-transform"
                >
                  {isEn ? "Read Full Article →" : "पूरा लेख पढ़ें →"}
                </a>
              </div>
            </div>

            {/* Card 2 */}
            <div className="group bg-white rounded-2xl overflow-hidden border border-[#C28E36]/40 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className="relative h-48 overflow-hidden bg-[#160E0C] border-b-2 border-[#C28E36]">
                <img
                  src="/images/yoga-pranayama.webp"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/images/tour-haridwar.webp"; }}
                  alt={isEn ? "Pranayama & Breathwork" : "प्राणायाम एवं श्वास साधना"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#160E0C]/75 via-transparent to-transparent" />
                <span className="absolute bottom-3 right-3 text-[11px] font-semibold px-3 py-1 rounded-full bg-[#160E0C]/80 text-[#F3D599] border border-[#C28E36]/60 backdrop-blur-sm">
                  {isEn ? "30 Min • All Levels" : "30 मिनट • सभी के लिए"}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-serif font-bold text-[#160E0C]">
                  {isEn ? "Pranayama & Breathwork" : "प्राणायाम एवं श्वास साधना"}
                </h3>
                <p className="text-sm text-[#4A3B32] mt-2 leading-relaxed">
                  {isEn
                    ? "Master Anulom-Vilom, Kapalbhati, and Bhramari to reduce stress and calm the mind."
                    : "तनाव मुक्ति, मानसिक शांति और एकाग्रता के लिए अनुलोम-विलोम, कपालभाति और भ्रामरी अभ्यास।"}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#3D2E25]">
                  <li>✓ {isEn ? "Lung capacity & detox" : "फेफड़ों की क्षमता एवं शुद्धि"}</li>
                  <li>✓ {isEn ? "Anxiety & sleep balance" : "तनाव मुक्ति एवं गहरी नींद"}</li>
                </ul>
                <a
                  href="/articles/JcjabSCCAGHPQKdbMXyt"
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#C84B1C] group-hover:translate-x-1 transition-transform"
                >
                  {isEn ? "Read Full Article →" : "पूरा लेख पढ़ें →"}
                </a>
              </div>
            </div>

            {/* Card 3 */}
            <div className="group bg-white rounded-2xl overflow-hidden border border-[#C28E36]/40 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
              <div className="relative h-48 overflow-hidden bg-[#160E0C] border-b-2 border-[#C28E36]">
                <img
                  src="/images/yoga-dhyana.webp"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/images/tour-haridwar.webp"; }}
                  alt={isEn ? "Dhyana & Mantra Sadhana" : "ध्यान एवं मंत्र साधना"}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#160E0C]/75 via-transparent to-transparent" />
                <span className="absolute bottom-3 right-3 text-[11px] font-semibold px-3 py-1 rounded-full bg-[#160E0C]/80 text-[#F3D599] border border-[#C28E36]/60 backdrop-blur-sm">
                  {isEn ? "20 Min • Daily" : "20 मिनट • दैनिक"}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-serif font-bold text-[#160E0C]">
                  {isEn ? "Dhyana & Mantra Sadhana" : "ध्यान एवं मंत्र साधना"}
                </h3>
                <p className="text-sm text-[#4A3B32] mt-2 leading-relaxed">
                  {isEn
                    ? "Experience deep inner stillness through guided meditation and sacred mantra chanting."
                    : "मंत्र जप, साक्षी भाव और ध्यान के माध्यम से गहरी आंतरिक शांति और आत्मिक उन्नति का अनुभव।"}
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-[#3D2E25]">
                  <li>✓ {isEn ? "Guided Om & Gayatri focus" : "ॐ एवं गायत्री ध्यान मार्गदर्शन"}</li>
                  <li>✓ {isEn ? "Mental clarity & peace" : "मानसिक एकाग्रता एवं शांत चित्त"}</li>
                </ul>
                <a
                  href="/articles/oXm45kntS303UsHhOGSR"
                  className="mt-auto pt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#C84B1C] group-hover:translate-x-1 transition-transform"
                >
                  {isEn ? "Read Full Article →" : "पूरा लेख पढ़ें →"}
                </a>
              </div>
            </div>
          </div>

          {/* Premium Live Yoga Classes Banner */}
          <div className="relative mt-12 rounded-3xl overflow-hidden border-2 border-[#C28E36] shadow-2xl">
            <img
              src="/images/tour-haridwar.webp"
              alt="Yoga & Ganga Meditation"
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#120A08]/95 via-[#160E0C]/90 to-[#2A160E]/85" />

            <div className="relative p-7 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C84B1C]/25 border border-[#C84B1C]/60 text-[#F3D599] text-[11px] font-bold tracking-wider uppercase">
                  <span className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse" />
                  {isEn ? "LIVE ONLINE & OFFLINE BATCHES" : "ऑनलाइन एवं ऑफलाइन योग कक्षाएं"}
                </div>
                <h3 className="text-2xl sm:text-4xl font-serif text-[#F3D599] mt-3">
                  {isEn ? "Join Our Daily Yoga Classes" : "हमारे दैनिक योग सत्र से जुड़ें"}
                </h3>
                <p className="text-xs sm:text-sm text-[#E8DFD1] mt-2 max-w-xl">
                  {isEn
                    ? "Personal & group sessions guided in Hindi & English. First trial session is complimentary for new seekers."
                    : "हिंदी और अंग्रेजी में व्यक्तिगत एवं समूह कक्षाएं। नए साधकों के लिए प्रथम परिचय सत्र निःशुल्क है।"}
                </p>

                <div className="mt-5 grid sm:grid-cols-2 gap-3 max-w-lg">
                  <div className="bg-white/5 border border-[#C28E36]/40 rounded-xl p-3.5 backdrop-blur-sm">
                    <p className="text-[11px] text-[#F3D599] font-bold uppercase tracking-wider">
                      {isEn ? "🌅 Morning Batch" : "🌅 प्रातः बैच"}
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">6:00 AM – 7:00 AM IST</p>
                  </div>
                  <div className="bg-white/5 border border-[#C28E36]/40 rounded-xl p-3.5 backdrop-blur-sm">
                    <p className="text-[11px] text-[#F3D599] font-bold uppercase tracking-wider">
                      {isEn ? "🌇 Evening Batch" : "🌇 सायं बैच"}
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">6:00 PM – 7:00 PM IST</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
                <a
                  href="#inquiry"
                  onClick={() => setSelectedInterest("दैनिक योग क्लास (Online / Offline)")}
                  className="w-full sm:w-auto lg:w-64 text-center px-6 py-3.5 rounded-xl bg-[#C84B1C] hover:bg-[#E05A24] text-[#FAF6EE] text-sm font-bold shadow-lg transition"
                >
                  {isEn ? "Book Free Trial Class →" : "फ्री ट्रायल क्लास बुक करें →"}
                </a>
                <a
                  href="#articles"
                  className="w-full sm:w-auto lg:w-64 text-center px-6 py-3 rounded-xl border border-[#C28E36] text-[#F3D599] hover:bg-white/10 text-xs font-semibold transition"
                >
                  {isEn ? "📖 Read Yoga Articles" : "📖 योग से जुड़े लेख पढ़ें"}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="bg-[#160E0C] text-[#FAF6EE] py-16 px-6 border-y-2 border-[#C28E36]">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-xs font-bold tracking-widest uppercase text-[#F3D599]">
              {isEn ? "ABOUT DIVYA GYAAN GANGA" : "हमारे बारे में"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-[#F3D599] mt-2 leading-snug">
              {isEn
                ? "Spreading Authentic Sanatan Wisdom Worldwide"
                : "प्रामाणिक सनातन ज्ञान और आध्यात्मिक सेवा का सेतु"}
            </h2>
            <p className="text-sm text-[#E8DFD1] mt-4 leading-relaxed">
              {isEn
                ? "Divya Gyaan Ganga is dedicated to preserving and sharing timeless Vedic knowledge, daily scriptural wisdom, authentic pujan essentials, traditional yoga practices, and curated spiritual pilgrimages across India."
                : "दिव्य ज्ञान गंगा का उद्देश्य प्राचीन वैदिक ज्ञान, दैनिक श्लोक, प्रामाणिक पूजन सामग्री, पारंपरिक योग-साधना और पवित्र तीर्थ यात्राओं को सरल एवं शुद्ध रूप में हर श्रद्धालु तक पहुँचाना है।"}
            </p>
            <p className="text-sm text-[#CFC3B4] mt-3 leading-relaxed">
              {isEn
                ? "Whether you seek daily spiritual inspiration, energized yantras and idols, or guidance for Haridwar, Kashi, and Vrindavan journeys, we serve you with devotion and authenticity."
                : "चाहे आपको दैनिक आध्यात्मिक मार्गदर्शन चाहिए, शुद्ध एवं अभिमंत्रित यंत्र-मूर्तियाँ, या हरिद्वार, काशी और वृंदावन की तीर्थ यात्रा का आयोजन — हम श्रद्धा और प्रामाणिकता के साथ आपकी सेवा में तत्पर हैं।"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#241814] border border-[#C28E36]/40 rounded-2xl p-6 text-center">
              <p className="text-3xl font-serif text-[#F3D599]">100%</p>
              <p className="text-xs text-[#E8DFD1] mt-1">
                {isEn ? "Authentic Pujan Items" : "शुद्ध एवं प्रामाणिक पूजन सामग्री"}
              </p>
            </div>
            <div className="bg-[#241814] border border-[#C28E36]/40 rounded-2xl p-6 text-center">
              <p className="text-3xl font-serif text-[#F3D599]">Daily</p>
              <p className="text-xs text-[#E8DFD1] mt-1">
                {isEn ? "Vedic Shloka & Articles" : "दैनिक श्लोक एवं धार्मिक लेख"}
              </p>
            </div>
            <div className="bg-[#241814] border border-[#C28E36]/40 rounded-2xl p-6 text-center">
              <p className="text-3xl font-serif text-[#F3D599]">Yoga</p>
              <p className="text-xs text-[#E8DFD1] mt-1">
                {isEn ? "Pranayama & Dhyana Guidance" : "योग, प्राणायाम एवं ध्यान मार्गदर्शन"}
              </p>
            </div>
            <div className="bg-[#241814] border border-[#C28E36]/40 rounded-2xl p-6 text-center">
              <p className="text-3xl font-serif text-[#F3D599]">24/7</p>
              <p className="text-xs text-[#E8DFD1] mt-1">
                {isEn ? "Pilgrimage & Seva Support" : "तीर्थ यात्रा एवं सेवा सहायता"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="inquiry" className="max-w-5xl mx-auto px-6 py-16">
        <div id="inquiry-contact-strip" className="max-w-5xl mx-auto px-6 mb-6">
          <div className="grid sm:grid-cols-3 gap-4 bg-[#160E0C] text-[#FAF6EE] border border-[#C28E36]/60 rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📞</span>
              <div>
                <p className="text-[11px] text-[#E6BE6C] uppercase font-bold tracking-wider">{isEn ? "Direct WhatsApp" : "सीधा WhatsApp संपर्क"}</p>
                <a href="https://wa.me/919120329548" target="_blank" rel="noreferrer" className="text-sm font-bold hover:text-[#F3D599] transition">+91 91203 29548</a>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">🕉️</span>
              <div>
                <p className="text-[11px] text-[#E6BE6C] uppercase font-bold tracking-wider">{isEn ? "Assurance" : "विश्वसनीय सेवा"}</p>
                <p className="text-xs text-[#CFC3B4]">{isEn ? "Certified Prasad & VIP Darshan Support" : "प्रमाणित प्रसाद व सुगम दर्शन सहायता"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">⏰</span>
              <div>
                <p className="text-[11px] text-[#E6BE6C] uppercase font-bold tracking-wider">{isEn ? "Support Hours" : "सहायता समय"}</p>
                <p className="text-xs text-[#CFC3B4]">{isEn ? "Daily 7:00 AM – 10:00 PM IST" : "प्रतिदिन सुबह 7 से रात 10 बजे तक"}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[#FFFDF9] border border-[#C28E36]/45 rounded-2xl p-8 sm:p-10">
          <h3 className="text-2xl sm:text-3xl text-center text-[#160E0C] mb-6">
            {isEn
              ? "Inquire About Spiritual Tours, Vedic Seva or Articles"
              : "तीर्थ यात्रा, पूजा संकल्प या आध्यात्मिक जिज्ञासा"}
          </h3>

          <form onSubmit={sendInquiry} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">{isEn ? "Full Name" : "आपका नाम"}</label>
              <input
                type="text"
                value={uName}
                onChange={(e) => setUName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">
                {isEn ? "WhatsApp / Phone" : "WhatsApp / फोन नंबर"}
              </label>
              <input
                type="tel"
                value={uPhone}
                onChange={(e) => setUPhone(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{isEn ? "Area of Interest" : "विषय चुनें"}</label>
              <input
                type="text"
                value={selectedInterest}
                onChange={(e) => setSelectedInterest(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{isEn ? "Country / City" : "देश / शहर"}</label>
              <input
                type="text"
                value={uCity}
                onChange={(e) => setUCity(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">
                {isEn ? "Your Message or Preferred Dates" : "आपका संदेश या संभावित तिथि"}
              </label>
              <textarea
                rows={3}
                value={uNotes}
                onChange={(e) => setUNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C28E36]/45 bg-[#FAF6EE] text-sm"
              />
            </div>
            <button
              type="submit"
              className="sm:col-span-2 py-3.5 rounded-lg bg-[#160E0C] hover:bg-[#C84B1C] text-[#F3D599] hover:text-white font-bold text-sm border border-[#C28E36] transition"
            >
              {isEn ? "Connect Directly on WhatsApp" : "WhatsApp पर संवाद शुरू करें"}
            </button>
          </form>
        </div>
      </section>

      {/* Full Article Reader Modal */}
      {activeArticle && (
        <div
          onClick={() => setActiveArticle(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-4 overflow-y-auto flex items-start justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF6EE] border-2 border-[#C28E36] rounded-2xl max-w-3xl w-full my-8 overflow-hidden shadow-2xl"
          >
            <div className="bg-[#160E0C] text-[#F3D599] px-6 py-3.5 flex justify-between items-center border-b border-[#C28E36]">
              <span className="text-xs font-bold uppercase tracking-widest">
                {isEn ? activeArticle.catEn : activeArticle.catHi}
              </span>
              <button
                onClick={() => setActiveArticle(null)}
                className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>
            <img src={activeArticle.cover} alt="" className="w-full h-64 object-cover border-b-2 border-[#C28E36]" />
            <div className="p-7 sm:p-9">
              <h2 className="text-2xl sm:text-3xl text-[#160E0C] mb-4">
                {isEn ? activeArticle.titleEn : activeArticle.titleHi}
              </h2>
              {activeArticle.shloka && (
                <div className="bg-[#F2E8D7] border-l-4 border-[#C84B1C] px-4 py-3 text-base text-[#160E0C] mb-5 rounded-r-lg">
                  {activeArticle.shloka}
                </div>
              )}
              <div className="space-y-5 text-[17px] font-serif text-[#1E1714] leading-[1.9] whitespace-pre-line">
                {isEn ? activeArticle.bodyEn : activeArticle.bodyHi}
              </div>
              <div className="mt-7 pt-5 border-t border-[#C28E36]/35 flex flex-wrap justify-between items-center gap-3">
                <a
                  href="#inquiry"
                  onClick={() => {
                    setSelectedInterest(activeArticle.interest);
                    setActiveArticle(null);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#C84B1C] text-white font-bold text-sm"
                >
                  {isEn ? "Inquire About This Journey" : "इस विषय पर यात्रा / सेवा पूछें"}
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    (isEn ? activeArticle.titleEn : activeArticle.titleHi) + " — Divya Gyaan Ganga"
                  )}`}
                  target="_blank"
                  className="text-sm font-bold text-[#C84B1C]"
                >
                  {isEn ? "Share on WhatsApp →" : "WhatsApp पर साझा करें →"}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#120A08] text-[#CFC3B4] pt-14 pb-10 px-6 border-t-2 border-[#C28E36]">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-10 pb-10 border-b border-[#C28E36]/25">
          <div>
            <h4 className="text-xl font-serif text-[#F3D599] font-bold">
              {isEn ? "Divya Gyaan Ganga" : "दिव्य ज्ञान गंगा"}
            </h4>
            <p className="text-xs leading-relaxed text-[#CFC3B4]/90 mt-3 max-w-sm">
              {isEn
                ? "A dedicated devotional portal preserving Sanatan wisdom, sacred fasts, daily panchang, and authentic pilgrimage guidance across India."
                : "सनातन धर्म, प्रमाणिक व्रत-त्योहार, दैनिक पंचांग एवं पावन भारत तीर्थ यात्राओं को समर्पित एक विश्वसनीय आध्यात्मिक मंच।"}
            </p>
            <p className="text-xs text-[#E6BE6C] mt-4 font-semibold">
              ॥ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ॥
            </p>
          </div>
          <div>
            <h5 className="text-xs uppercase tracking-[0.2em] text-[#E6BE6C] font-bold mb-4">
              {isEn ? "Quick Navigation" : "प्रमुख कड़ियाँ"}
            </h5>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#daily-panchang-strip" className="hover:text-[#F3D599] transition">{isEn ? "Daily Panchang & Shloka" : "आज का पंचांग व श्लोक"}</a></li>
              <li><a href="#articles" className="hover:text-[#F3D599] transition">{isEn ? "Sanatan Essays & Guides" : "धार्मिक ज्ञान एवं लेख"}</a></li>
              <li><a href="#tours" className="hover:text-[#F3D599] transition">{isEn ? "Sacred Pilgrimage Tours" : "पावन भारत आध्यात्मिक यात्रा"}</a></li>
              <li><a href="#shop" className="hover:text-[#F3D599] transition">{isEn ? "Sacred Pujan Store" : "दिव्य पूजन स्टोर"}</a></li>
              <li><a href="#inquiry" className="hover:text-[#F3D599] transition">{isEn ? "Yatra Inquiry & Guidance" : "यात्रा परामर्श व संपर्क"}</a></li>
            </ul>
          </div>
          <div>
            <h5 className="text-xs uppercase tracking-[0.2em] text-[#E6BE6C] font-bold mb-4">
              {isEn ? "Connect & Receive Updates" : "संपर्क एवं पावन संदेश"}
            </h5>
            <p className="text-xs text-[#CFC3B4]/90 leading-relaxed mb-4">
              {isEn
                ? "Get Ekadashi dates, festival reminders, and curated pilgrimage itineraries directly on WhatsApp."
                : "प्रत्येक एकादशी, शुभ मुहूर्त और तीर्थ यात्रा की जानकारी सीधे WhatsApp पर प्राप्त करें।"}
            </p>
            <a
              href="https://wa.me/919120329548"
              target="_blank"
              rel="noreferrer"
              className="inline-block px-5 py-2.5 rounded-full bg-[#C28E36] text-[#160E0C] text-xs font-bold hover:bg-[#E6BE6C] transition"
            >
              {isEn ? "WhatsApp: +91 91203 29548 →" : "WhatsApp संपर्क: +91 91203 29548 →"}
            </a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#CFC3B4]/75">
          <p>© {new Date().getFullYear()} {isEn ? "Divya Gyaan Ganga. All rights reserved." : "दिव्य ज्ञान गंगा। सर्वाधिकार सुरक्षित।"}</p>
          <p>{isEn ? "Dedicated to Sanatan Culture & Sacred Wisdom" : "सनातन संस्कृति एवं आध्यात्मिक चेतना को समर्पित"}</p>
        </div>
      </footer>

      {/* Floating Bhakti Mode / Om Naad Audio Toggle */}
      <button
        type="button"
        onClick={toggleBhaktiAudio}
        title={isEn ? "Toggle Sacred Sound" : "शंख व नाद (भक्ति मोड)"}
        className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-full text-xs font-bold shadow-xl border transition flex items-center gap-2 cursor-pointer ${
          bhaktiOn
            ? "bg-[#C28E36] text-[#160E0C] border-[#F3D599] animate-pulse"
            : "bg-[#160E0C] text-[#F3D599] border-[#C28E36] hover:bg-[#C28E36] hover:text-[#160E0C]"
        }`}
      >
        <span>{bhaktiOn ? "🔔" : "🔕"}</span>
        <span>{isEn ? (bhaktiOn ? "Om Naad On" : "Bhakti Mode") : (bhaktiOn ? "ॐ नाद चालू" : "भक्ति मोड")}</span>
      </button>
    </div>
  );
}
