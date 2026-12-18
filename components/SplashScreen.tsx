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

    const fadeTimer = setTimeout(() => setFading(true), 1400);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("dgg_splash_seen", "1");
    }, 2050);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#090605] transition-opacity duration-700 ease-out ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="absolute w-80 h-80 rounded-full bg-[#C28E36]/25 blur-3xl animate-pulse" />
      <div className="relative z-10 splash-zoom">
        <img
          src="/images/logo.webp"
          alt="Divya Gyaan Ganga"
          className="w-56 h-56 sm:w-64 sm:h-64 rounded-full object-contain drop-shadow-[0_0_35px_rgba(243,213,153,0.5)]"
        />
      </div>
    </div>
  );
}
