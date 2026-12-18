"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("dgg_splash_seen")) {
      setVisible(false);
      return;
    }

    const fadeTimer = setTimeout(() => setFading(true), 2100);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("dgg_splash_seen", "1");
    }, 2800);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#090605] overflow-hidden transition-opacity duration-700 ease-out ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Full-screen Golden Aura */}
      <div className="absolute w-[90vmin] h-[90vmin] rounded-full bg-[#C28E36]/20 blur-3xl animate-pulse" />

      {/* Logo scaling from 0 to full visible page */}
      <div className="relative z-10 splash-full-zoom flex items-center justify-center">
        <img
          src="/images/logo.webp"
          alt="Divya Gyaan Ganga"
          className="w-[86vmin] h-[86vmin] max-w-[92vw] max-h-[92vh] rounded-full object-contain drop-shadow-[0_0_55px_rgba(243,213,153,0.45)]"
        />
      </div>
    </div>
  );
}
