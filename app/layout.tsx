import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Tiro_Devanagari_Hindi } from "next/font/google";
import "./globals.css";

const notoSansDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-sans-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const tiroDevanagariHindi = Tiro_Devanagari_Hindi({
  variable: "--font-tiro-devanagari-hindi",
  subsets: ["devanagari", "latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "दिव्य ज्ञान गंगा | Divya Gyaan Ganga — आध्यात्मिक ज्ञान, तीर्थ यात्रा एवं पूजन सामग्री",
  description:
    "हरिद्वार हर की पौड़ी का शुद्ध गंगाजल, अभिमंत्रित रुद्राक्ष, तीर्थ यात्रा मार्गदर्शन एवं सनातन धर्म से जुड़े प्रमाणिक लेख।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="hi"
      className={`${notoSansDevanagari.variable} ${tiroDevanagariHindi.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
