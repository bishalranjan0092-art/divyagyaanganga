import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Karma } from "next/font/google";
import "./globals.css";
import SplashScreen from "@/components/SplashScreen";

const notoSansDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-sans-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const karma = Karma({
  variable: "--font-karma",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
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
      className={`${notoSansDevanagari.variable} ${karma.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <SplashScreen /><div id="dgg-page-content" className="min-h-full flex flex-col flex-1 will-change-transform">{children}</div></body>
    </html>
  );
}
