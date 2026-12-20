require("dotenv").config({ path: ".env.local" });
const { initializeApp, getApps, cert } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const path = require("path");
const fs = require("fs");

if (!getApps().length) {
  const saPath = path.join(process.cwd(), "service-account.json");
  if (fs.existsSync(saPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(saPath, "utf8"));
    initializeApp({ credential: cert(serviceAccount) });
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    initializeApp({ credential: cert(serviceAccount) });
  } else {
    throw new Error("service-account.json ya FIREBASE_SERVICE_ACCOUNT env variable nahi mila!");
  }
}

const db = getFirestore();

const YOGA_ARTICLES = [
  {
    slug: "hatha-yoga-surya-namaskar-vidhi-vaigyanik-labh",
    catHi: "योग एवं साधना",
    catEn: "Yoga & Wellness",
    titleHi: "हठ योग और सूर्य नमस्कार: वैज्ञानिक लाभ, 12 चरण विधि और सावधानियां",
    titleEn: "Hatha Yoga & Surya Namaskar: Scientific Benefits, 12-Step Method & Precautions",
    metaDescriptionHi:
      "हठ योग और सूर्य नमस्कार के 12 चरण, वैज्ञानिक लाभ, कमर दर्द व वजन घटाने में इसकी भूमिका और प्रातःकालीन अभ्यास की सही विधि जानें।",
    metaDescriptionEn:
      "Learn the 12 steps of Surya Namaskar, scientific benefits of Hatha Yoga, posture relief, and morning practice precautions.",
    keywords: [
      "हठ योग के लाभ",
      "सूर्य नमस्कार 12 चरण",
      "सुबह योग करने के फायदे",
      "कमर दर्द के लिए योग",
      "Hatha Yoga benefits in Hindi"
    ],
    shloka: "॥ आदित्याय नमस्कारान् ये कुर्वन्ति दिने दिने। जन्मान्तरसहस्रेषु दारिद्र्यं नोपजायते ॥",
    cover: "/images/tour-haridwar.webp",
    interest: "हठ योग एवं सूर्य नमस्कार सत्र",
    status: "published",
    bodyHi: `आज की भागदौड़ भरी जीवनशैली, घंटों स्क्रीन के सामने बैठने की आदत और अनियमित दिनचर्या ने शारीरिक एवं मानसिक तनाव को आम बना दिया है। आधुनिक चिकित्सा विज्ञान और प्राचीन भारतीय योग शास्त्र—दोनों ही इस बात पर सहमत हैं कि यदि दिन की शुरुआत केवल 30 से 45 मिनट के नियमित हठ योग (Hatha Yoga) और सूर्य नमस्कार (Surya Namaskar) से की जाए, तो शरीर की कार्यक्षमता, रोग-प्रतिरोधक शक्ति और मानसिक एकाग्रता में उल्लेखनीय सुधार देखने को मिलता है।

## हठ योग क्या है? (पारंपरिक और वैज्ञानिक दृष्टिकोण)

संस्कृत शब्द 'हठ' दो बीजाक्षरों से मिलकर बना है—'ह' (सूर्य/पिंगला नाड़ी, जो शरीर की सक्रियता और ऊष्मा का प्रतीक है) और 'ठ' (चंद्र/इड़ा नाड़ी, जो शीतलता और शांति का प्रतीक है)। हठ योग का मूल उद्देश्य शरीर की इन दोनों ऊर्जा धाराओं में संतुलन स्थापित करना है।

स्वात्माराम जी द्वारा रचित प्रामाणिक ग्रंथ 'हठयोग प्रदीपिका' के अनुसार, आसन और प्राणायाम के माध्यम से शरीर को शुद्ध और स्थिर किए बिना उच्च ध्यान अवस्था तक पहुँचना कठिन है। आधुनिक शोध बताते हैं कि नियमित हठ योगाभ्यास मांसपेशियों की लचक बढ़ाता है, जोड़ों के दर्द को कम करता है और पैरासिम्पेथेटिक नर्वस सिस्टम को सक्रिय कर कोर्टिसोल (तनाव हार्मोन) के स्तर को नियंत्रित रखने में मदद करता है।

## सूर्य नमस्कार: 12 आसनों का संपूर्ण शारीरिक व्यायाम

सूर्य नमस्कार केवल एक व्यायाम नहीं, बल्कि 12 क्रमिक आसनों, श्वास नियंत्रण और मंत्र उच्चारण का समन्वित अभ्यास है। प्रातःकाल सूर्योदय के समय पूर्व दिशा की ओर मुख करके इसका अभ्यास करना सबसे उत्तम माना जाता है।

1. प्रणामासन (Prayer Pose): सीधे खड़े होकर दोनों हथेलियों को छाती के सामने नमस्कार मुद्रा में जोड़ें। (सामान्य श्वास)
2. हस्त उत्तानासन (Raised Arms Pose): श्वास अंदर भरते हुए दोनों हाथों को ऊपर उठाएं और कमर से हल्का पीछे झुकें।
3. हस्त पादासन (Standing Forward Bend): श्वास छोड़ते हुए कमर से आगे झुकें और हथेलियों को पैरों के पास ज़मीन पर रखने का प्रयास करें।
4. अश्व संचालनासन (Equestrian Pose): श्वास भरते हुए दायां पैर पीछे ले जाएं, बायां घुटना मोड़ें और ऊपर की ओर देखें।
5. दंडासन / पर्वतासन (Stick/Plank Pose): श्वास छोड़ते हुए बायां पैर भी पीछे ले जाएं और पूरे शरीर को एक सीधी रेखा में रखें।
6. अष्टांग नमस्कार (Eight-Limbed Salute): श्वास रोकते या सामान्य छोड़ते हुए घुटने, छाती और ठोड़ी को ज़मीन पर टिकाएं।
7. भुजंगासन (Cobra Pose): श्वास भरते हुए छाती को आगे की ओर ऊपर उठाएं और कोहनियों को हल्का मोड़कर रखें।
8. पर्वतासन (Downward Facing Dog): श्वास छोड़ते हुए कूल्हों को ऊपर उठाकर शरीर को उल्टे 'V' आकार में लाएं।
9. अश्व संचालनासन (दोहराव): श्वास भरते हुए दायां पैर आगे दोनों हाथों के बीच लाएं।
10. हस्त पादासन (दोहराव): श्वास छोड़ते हुए बायां पैर भी आगे लाकर झुकें।
11. हस्त उत्तानासन (दोहराव): श्वास भरते हुए दोनों हाथों को ऊपर उठाकर हल्का पीछे झुकें।
12. प्रणामासन (समापन): श्वास छोड़ते हुए वापस सामान्य नमस्कार मुद्रा में लौट आएं।

दोनों पैरों से एक-एक बार करने पर 1 पूर्ण चक्र माना जाता है। शुरुआती साधक 3 से 5 चक्र से शुरुआत कर सकते हैं।

## नियमित अभ्यास के प्रमुख लाभ

- रीढ़ की हड्डी और पोस्चर में सुधार: आगे और पीछे झुकने वाले आसनों का क्रम रीढ़ को लचीला बनाता है और लंबे समय तक डेस्क पर बैठने से होने वाले तनाव को कम करता है।
- रक्त संचार और हृदय स्वास्थ्य: मध्यम गति से किए गए 6 से 12 चक्र हृदय की धड़कन को संतुलित रूप से बढ़ाते हैं, जिससे कार्डियोवस्कुलर क्षमता बेहतर होती है।
- चयापचय (Metabolism) और वजन प्रबंधन: शरीर की सभी प्रमुख मांसपेशियां सक्रिय होने से कैलोरी बर्न होती है और पाचन तंत्र सुदृढ़ रहता है।
- हार्मोनल संतुलन: गर्दन, पेट और श्रोणि क्षेत्र में खिंचाव व दबाव के कारण थायरॉइड और अंतःस्रावी ग्रंथियों की कार्यप्रणाली को सहायता मिलती है।

## किसे सावधानी रखनी चाहिए?

गंभीर स्लिप डिस्क, हर्निया, उच्च रक्तचाप (High BP) या हाल ही में हुई किसी सर्जरी वाले व्यक्तियों को किसी योग्य योग शिक्षक के मार्गदर्शन में ही अभ्यास करना चाहिए। गर्भवती महिलाओं और मासिक धर्म के शुरुआती दिनों में तीव्र आगे-पीछे झुकने वाले आसनों से परहेज़ करने की सलाह दी जाती है।`,
    bodyEn: `Starting your morning with 30 to 45 minutes of traditional Hatha Yoga and Surya Namaskar improves spinal flexibility, cardiovascular circulation, metabolism, and stress regulation. Derived from the Sanskrit roots 'Ha' (sun/active energy) and 'Tha' (moon/calming energy), Hatha Yoga prepares both body and mind for deeper meditative states.

Practice 3 to 5 slow rounds of the 12-step Surya Namaskar sequence on an empty stomach at sunrise, coordinating every posture with deep nasal inhalation and exhalation. People with slip disc, hernia, uncontrolled high blood pressure, or recent surgery should consult a qualified yoga instructor before starting.`,
    faqsHi: [
      {
        q: "क्या शुरुआती लोग रोज़ सूर्य नमस्कार कर सकते हैं?",
        a: "हाँ, स्वस्थ व्यक्ति प्रतिदिन 3 से 5 धीमे चक्रों से शुरुआत कर सकते हैं और धीरे-धीरे अपनी क्षमतानुसार संख्या बढ़ा सकते हैं।"
      },
      {
        q: "सूर्य नमस्कार करने का सबसे सही समय क्या है?",
        a: "प्रातःकाल खाली पेट, शौच आदि से निवृत्त होकर सूर्योदय के समय अभ्यास करना सर्वोत्तम होता है।"
      }
    ],
    faqsEn: [
      {
        q: "Can beginners practice Surya Namaskar daily?",
        a: "Yes, healthy beginners can start with 3 to 5 slow rounds daily and gradually increase as stamina builds."
      },
      {
        q: "What is the best time to practice Surya Namaskar?",
        a: "Early morning at sunrise on an empty stomach is considered ideal."
      }
    ]
  },
  {
    slug: "pranayama-shwas-sadhana-anulom-vilom-kapalbhati-labh",
    catHi: "योग एवं साधना",
    catEn: "Yoga & Wellness",
    titleHi: "प्राणायाम और श्वास साधना: अनुलोम-विलोम, कपालभाति व भ्रामरी के वैज्ञानिक लाभ",
    titleEn: "Pranayama & Breathwork: Scientific Benefits of Anulom-Vilom, Kapalbhati & Bhramari",
    metaDescriptionHi:
      "तनाव मुक्ति, फेफड़ों की क्षमता और गहरी नींद के लिए अनुलोम-विलोम, कपालभाति और भ्रामरी प्राणायाम की सही विधि, समय और सावधानियां जानें।",
    metaDescriptionEn:
      "Discover the correct technique, duration, and precautions for Anulom-Vilom, Kapalbhati, and Bhramari Pranayama for stress relief and better sleep.",
    keywords: [
      "प्राणायाम के प्रकार और लाभ",
      "अनुलोम विलोम करने की सही विधि",
      "कपालभाति सावधानियां",
      "भ्रामरी प्राणायाम नींद",
      "Pranayama benefits in Hindi"
    ],
    shloka: "॥ प्राणायामेन युक्तेन सर्वरोगक्षयो भवेत् ॥",
    cover: "/images/tour-haridwar.webp",
    interest: "प्राणायाम एवं श्वास साधना",
    status: "published",
    bodyHi: `मनुष्य भोजन के बिना कई दिन और जल के बिना कुछ दिन जीवित रह सकता है, लेकिन श्वास के बिना कुछ मिनट भी संभव नहीं। योग दर्शन में श्वास केवल ऑक्सीजन लेने की शारीरिक क्रिया नहीं, बल्कि 'प्राण' (जीवन ऊर्जा) को नियंत्रित करने का माध्यम है। महर्षि पतंजलि ने अपने 'योगसूत्र' में प्राणायाम को अष्टांग योग का चौथा महत्वपूर्ण अंग बताया है।

आधुनिक न्यूरोसाइंस और पल्मोनरी रिसर्च में भी यह बात सामने आई है कि धीमी, लयबद्ध और नियंत्रित श्वास प्रक्रिया वेगस नर्व (Vagus Nerve) को उत्तेजित करती है, जिससे हृदय गति सामान्य होती है, चिंता कम होती है और शरीर में ऑक्सीजन का उपयोग बेहतर ढंग से होता है।

## प्राणायाम के तीन मूल स्तंभ

1. पूरक (Inhalation): नियंत्रित और धीमी गति से श्वास अंदर भरना।
2. कुंभक (Retention): श्वास को कुछ क्षण भीतर (अंतर्कुंभक) या बाहर (बहिर्कुंभक) रोकना। शुरुआती साधकों को कुंभक बिना विशेषज्ञ मार्गदर्शन के नहीं करना चाहिए।
3. रेचक (Exhalation): श्वास को धीरे-धीरे और पूरी तरह बाहर छोड़ना।

## दैनिक जीवन के लिए 3 सबसे प्रभावी प्राणायाम

### 1. अनुलोम-विलोम (नाड़ी शोधन प्राणायाम)
यह सबसे सुरक्षित और संतुलित प्राणायाम माना जाता है। किसी भी आरामदायक ध्यान आसन (सुखासन या पद्मासन) में रीढ़ सीधी करके बैठें। दाहिने हाथ के अंगूठे से दाहिनी नासिका बंद करें और बाईं नासिका से धीरे-धीरे गहरी श्वास लें। अब अनामिका उंगली से बाईं नासिका बंद करें और दाहिनी नासिका से श्वास धीरे-धीरे छोड़ें। फिर दाहिनी से श्वास लेकर बाईं से छोड़ें। प्रतिदिन 5 से 10 मिनट इसका अभ्यास मस्तिष्क के दोनों गोलार्धों में संतुलन, मानसिक तनाव में कमी और श्वसन तंत्र की शुद्धि में सहायक होता है।

### 2. कपालभाति (शुद्धि क्रिया)
हठ योग में कपालभाति को षट्कर्म (शरीर शुद्धि क्रिया) के अंतर्गत रखा गया है। इसमें श्वास को निष्क्रिय रूप से अंदर आने दिया जाता है और पेट की मांसपेशियों को हल्के झटके के साथ अंदर खींचते हुए श्वास को नाक से बाहर छोड़ा जाता है। शुरुआती स्तर पर 1 मिनट में 30 से 40 स्ट्रोक के 2 से 3 राउंड पर्याप्त हैं। यह पाचन शक्ति सुधारने और शरीर में ताज़गी लाने में मदद करता है।

### 3. भ्रामरी प्राणायाम (हम्मिग बी ब्रीदिंग)
तुरंत मानसिक शांति और अच्छी नींद के लिए भ्रामरी बेहद असरदार माना जाता है। आराम से बैठकर आंखें बंद करें, दोनों हाथों की तर्जनी उंगलियों से कानों को हल्के से बंद करें। गहरी श्वास लें और छोड़ते समय गले से भंवरे जैसी गुंजन निकालें। प्रतिदिन 5 से 11 बार इसका अभ्यास सिरदर्द, अनिद्रा, क्रोध और अत्यधिक विचारों की चंचलता को शांत करने में सहायता करता है।

## प्राणायाम के दौरान ज़रूरी सावधानियां

प्राणायाम हमेशा हवादार, शांत और प्रदूषण-रहित स्थान पर करें। खाली पेट अभ्यास करें या भोजन के कम से कम 3 से 4 घंटे बाद ही करें। उच्च रक्तचाप (High BP), हृदय रोग, हर्निया, मिर्गी या गर्भावस्था के दौरान कपालभाति का तीव्र अभ्यास नहीं करना चाहिए। ऐसे में धीमा अनुलोम-विलोम और भ्रामरी अधिक उपयुक्त होते हैं।`,
    bodyEn: `Pranayama is the fourth limb of Patanjali's Ashtanga Yoga, focusing on conscious control of life force (Prana) through breath. Modern neuroscience confirms that slow, rhythmic breathing stimulates the vagus nerve, lowers cortisol, and supports respiratory health.

Daily practice of Anulom-Vilom (5–10 minutes), moderate Kapalbhati (for healthy practitioners on an empty stomach), and Bhramari (5–11 rounds) helps calm anxiety and improve sleep quality. Those with high blood pressure, heart conditions, hernia, or pregnancy should avoid forceful Kapalbhati.`,
    faqsHi: [
      {
        q: "क्या रात को सोने से पहले प्राणायाम किया जा सकता है?",
        a: "हाँ, सोने से पहले 5 से 7 मिनट का धीमा अनुलोम-विलोम और भ्रामरी प्राणायाम गहरी नींद लाने में सहायक होता है। रात में कपालभाति या भस्त्रिका से बचें।"
      },
      {
        q: "प्राणायाम का असर कितने दिनों में दिखता है?",
        a: "नियमित अभ्यास करने पर कई लोगों को 2 से 4 सप्ताह के भीतर हल्कापन, बेहतर नींद और तनाव के स्तर में सकारात्मक बदलाव महसूस होने लगता है।"
      }
    ],
    faqsEn: [
      {
        q: "Can Pranayama be done before sleep?",
        a: "Yes, gentle Anulom-Vilom and Bhramari before bedtime help calm the nervous system and support deeper sleep."
      }
    ]
  },
  {
    slug: "dhyana-mantra-sadhana-om-gayatri-mansik-shanti",
    catHi: "योग एवं साधना",
    catEn: "Yoga & Wellness",
    titleHi: "ध्यान और मंत्र साधना: ॐ जप, गायत्री ध्यान और मानसिक शांति का विज्ञान",
    titleEn: "Dhyana & Mantra Sadhana: The Science of Om Chanting, Gayatri Meditation & Inner Peace",
    metaDescriptionHi:
      "रोज़ केवल 15-20 मिनट ध्यान और मंत्र साधना कैसे करें? ॐ जप, गायत्री ध्यान के वैज्ञानिक लाभ, सही आसन और शुरुआती साधकों के लिए सरल गाइड।",
    metaDescriptionEn:
      "A beginner-friendly guide to practicing 15-20 minutes of daily meditation, Om chanting, and Gayatri mantra sadhana for mental clarity and peace.",
    keywords: [
      "ध्यान कैसे करें शुरुआत से",
      "मंत्र साधना के वैज्ञानिक लाभ",
      "ॐ उच्चारण के फायदे",
      "गायत्री मंत्र ध्यान विधि",
      "Meditation and mantra benefits Hindi"
    ],
    shloka: "॥ ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥",
    cover: "/images/tour-haridwar.webp",
    interest: "ध्यान एवं मंत्र साधना",
    status: "published",
    bodyHi: `अधिकांश लोगों को लगता है कि ध्यान (Meditation) का अर्थ विचारों को पूरी तरह रोक देना है, जबकि वास्तव में ध्यान का अर्थ विचारों के प्रति साक्षी भाव (जागरूकता) विकसित करना है। श्रीमद्भगवद्गीता के छठे अध्याय में भगवान श्रीकृष्ण ने कहा है कि मन चंचल अवश्य है, लेकिन अभ्यास और वैराग्य के द्वारा इसे नियंत्रित किया जा सकता है।

आधुनिक वैज्ञानिक अध्ययनों से संकेत मिलता है कि नियमित ध्यान और मंत्रोच्चारण मस्तिष्क के उस हिस्से (Amygdala) की सक्रियता को कम करने में मदद करते हैं जो भय और चिंता से जुड़ा होता है, जबकि एकाग्रता और निर्णय क्षमता से जुड़े प्रीफ्रंटल कॉर्टेक्स को मजबूत करते हैं।

## ध्यान में मंत्रों का क्या महत्व है?

ध्यान लगाते समय हमारा मन अक्सर भूतकाल की यादों या भविष्य की चिंताओं में भटकता है। मंत्र (मनः + त्रायते = जो मन की रक्षा करे) मन को एक सकारात्मक ध्वनि और अर्थ पर टिकाने का काम करता है।

### 1. ॐ (ओम) ध्वनि ध्यान
ॐ ब्रह्मांडीय नाद का प्रतीक माना जाता है। यह तीन ध्वनियों—अ, उ, म—के मेल से बनता है। 'अ' का उच्चारण नाभि और पेट के क्षेत्र में कंपन पैदा करता है, 'उ' का कंपन छाती और हृदय क्षेत्र में महसूस होता है, और 'म' का कंपन सिर और मस्तक के क्षेत्र को शांत करता है। नियमित रूप से 5 से 10 मिनट धीमे ॐ उच्चारण से श्वसन दर धीमी होती है और मानसिक थकान कम होने में मदद मिलती है।

### 2. गायत्री मंत्र ध्यान
यदि आप जीवन में एकाग्रता, स्पष्टता और सकारात्मक ऊर्जा चाहते हैं, तो प्रातःकाल गायत्री मंत्र का मानसिक या उपांशु (धीमी ध्वनि में) जप करना अत्यंत लाभकारी माना गया है। इस मंत्र में किसी भौतिक वस्तु की नहीं, बल्कि सद्बुद्धि और विवेक के प्रकाश की प्रार्थना की जाती है।

## शुरुआती साधकों के लिए 15 मिनट की सरल ध्यान विधि

1. स्थान और आसन (2 मिनट): एक शांत कोना चुनें। सुखासन, अर्धपद्मासन या कुर्सी पर रीढ़ सीधी करके बैठें। दोनों हाथों को ज्ञान मुद्रा में घुटनों पर रखें।
2. शरीर को शिथिल करें (2 मिनट): आंखें कोमलता से बंद करें। कंधों, जबड़े व माथे के तनाव को ढीला छोड़ दें।
3. श्वास पर ध्यान (4 मिनट): अपनी स्वाभाविक श्वास को आती-जाती हुई देखें। श्वास को बदलने की कोशिश न करें।
4. मंत्र जप या साक्षी भाव (5 मिनट): श्वास अंदर लेते समय मन में 'ॐ' या 'सो' और छोड़ते समय 'हम्' या शांत गुंजन का अनुभव करें। यदि विचार आएं, तो उनसे लड़ें नहीं; बस प्यार से ध्यान वापस श्वास या मंत्र पर ले आएं।
5. समापन (2 मिनट): दोनों हथेलियों को आपस में रगड़कर हल्की गर्माहट आंखों पर रखें और मुस्कान के साथ आंखें खोलें।

## ध्यान में निरंतरता बनाए रखने के 4 सूत्र

रोज़ एक ही समय और एक ही स्थान पर बैठने से मस्तिष्क जल्दी शांत अवस्था में प्रवेश करने की आदत बना लेता है। पहले दिन 1 घंटा बैठने के बजाय रोज़ केवल 10 से 15 मिनट का नियमित अभ्यास कहीं अधिक प्रभावी होता है। किसी दिन मन अधिक भटके तो निराश न हों, बल्कि इसे प्रक्रिया का स्वाभाविक हिस्सा मानें। हल्का सात्विक आहार और नियमित नींद ध्यान की गहराई को स्वाभाविक रूप से बढ़ाते हैं।`,
    bodyEn: `Meditation (Dhyana) is not about forcing thoughts to stop—it is about developing gentle awareness. Just 15 minutes a day of observing your breath, chanting Om, or meditating on the Gayatri Mantra helps calm mental restlessness and strengthens emotional balance.

Sit with a straight spine in a quiet space, relax your shoulders and jaw, observe natural breathing, and return patiently to your mantra whenever thoughts arise. Consistency matters far more than duration.`,
    faqsHi: [
      {
        q: "ध्यान करते समय बहुत विचार आते हैं, क्या यह सामान्य है?",
        a: "जी हाँ, शुरुआत में यह पूरी तरह सामान्य है। जब आप यह नोटिस कर पाते हैं कि विचार आ रहे हैं, वही वास्तव में जागरूकता (ध्यान) की पहली सीढ़ी है।"
      },
      {
        q: "क्या ध्यान करने के लिए माला का होना आवश्यक है?",
        a: "नहीं, बिना माला के भी केवल श्वास या मानसिक मंत्र जप के माध्यम से ध्यान किया जा सकता है।"
      }
    ],
    faqsEn: [
      {
        q: "Is it normal to get many thoughts while meditating?",
        a: "Yes, noticing wandering thoughts is itself the first step of mindfulness and meditation."
      }
    ]
  }
];

async function seedYogaArticles() {
  console.log("Seeding 3 Yoga SEO articles to Firestore...");
  const results = [];

  for (const article of YOGA_ARTICLES) {
    const existing = await db
      .collection("articles")
      .where("slug", "==", article.slug)
      .limit(1)
      .get();

    if (!existing.empty) {
      const docRef = existing.docs[0].ref;
      await docRef.set(
        {
          ...article,
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      console.log(`♻️ Updated existing article: ${article.slug} -> ID: ${docRef.id}`);
      results.push({ id: docRef.id, slug: article.slug, titleHi: article.titleHi });
    } else {
      const docRef = await db.collection("articles").add({
        ...article,
        createdAt: FieldValue.serverTimestamp(),
      });
      console.log(`✅ Published new article: ${article.slug} -> ID: ${docRef.id}`);
      results.push({ id: docRef.id, slug: article.slug, titleHi: article.titleHi });
    }
  }

  console.log("\n=== DONE! EXACT ARTICLE IDs ===");
  console.log(JSON.stringify(results, null, 2));
}

seedYogaArticles()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Error seeding yoga articles:", err);
    process.exit(1);
  });
