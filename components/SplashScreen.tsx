"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [dissolving, setDissolving] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("dgg_splash_seen")) {
      setVisible(false);
      return;
    }

    // 1.8s tak logo smoothly bada hoga, uske baad 1.1s ka smooth dissolve
    const dissolveTimer = setTimeout(() => setDissolving(true), 1800);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("dgg_splash_seen", "1");
    }, 2950);

    return () => {
      clearTimeout(dissolveTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#090605] overflow-hidden transition-opacity duration-[1100ms] ease-in-out ${
        dissolving ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Soft Golden Ambient Glow */}
      <div
        className={`absolute w-[95vmin] h-[95vmin] rounded-full bg-[#C28E36]/20 blur-3xl transition-all duration-[1100ms] ${
          dissolving ? "scale-125 opacity-0" : "scale-100 opacity-100"
        }`}
      />

      {/* Logo: zero se full zoom + seamless radial edge blend + dissolve scale */}
      <div
        className={`relative z-10 flex items-center justify-center transition-all duration-[1100ms] ease-in-out ${
          dissolving ? "scale-[1.18] opacity-0 blur-[2px]" : "splash-full-zoom"
        }`}
      >
        <img
          src="/images/logo.webp"
          alt="Divya Gyaan Ganga"
          className="w-[82vmin] h-[82vmin] max-w-[90vw] max-h-[90vh] object-contain"
          style={{
            WebkitMaskImage:
              "radial-gradient(circle, rgba(0,0,0,1) 58%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0) 76%)",
            maskImage:
              "radial-gradient(circle, rgba(0,0,0,1) 58%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0) 76%)",
          }}
        />
      </div>
    </div>
  );
}
