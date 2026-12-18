"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [phase, setPhase] = useState<"start" | "zoom" | "dissolve" | "done">("start");

  useEffect(() => {
    if (sessionStorage.getItem("dgg_splash_seen")) {
      setPhase("done");
      return;
    }

    // Force browser to paint scale(0.05) first, then start smooth zoom-in
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhase("zoom");
      });
    });

    const dissolveTimer = setTimeout(() => {
      setPhase("dissolve");
    }, 1950);

    const doneTimer = setTimeout(() => {
      sessionStorage.setItem("dgg_splash_seen", "1");
      setPhase("done");
    }, 3200);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(dissolveTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#090605] overflow-hidden"
      style={{
        opacity: phase === "dissolve" ? 0 : 1,
        transition: "opacity 1200ms cubic-bezier(0.4, 0, 0.2, 1)",
        pointerEvents: phase === "dissolve" ? "none" : "auto",
      }}
    >
      {/* Ambient Golden Glow */}
      <div
        className="absolute w-[90vmin] h-[90vmin] rounded-full bg-[#C28E36]/20 blur-3xl"
        style={{
          transform:
            phase === "start"
              ? "scale(0.1)"
              : phase === "zoom"
              ? "scale(1)"
              : "scale(1.3)",
          opacity: phase === "start" ? 0 : phase === "zoom" ? 1 : 0,
          transition:
            phase === "zoom"
              ? "transform 1800ms cubic-bezier(0.16, 1, 0.3, 1), opacity 800ms ease-out"
              : "transform 1200ms ease-in-out, opacity 1200ms ease-in-out",
        }}
      />

      {/* Logo: Guaranteed scale 0.05 → 1 → dissolve */}
      <img
        src="/images/logo.webp"
        alt="Divya Gyaan Ganga"
        className="relative z-10 w-[82vmin] h-[82vmin] max-w-[90vw] max-h-[90vh] object-contain will-change-transform"
        style={{
          transform:
            phase === "start"
              ? "scale(0.05)"
              : phase === "zoom"
              ? "scale(1)"
              : "scale(1.22)",
          opacity: phase === "start" ? 0 : phase === "zoom" ? 1 : 0,
          transition:
            phase === "zoom"
              ? "transform 1800ms cubic-bezier(0.16, 1, 0.3, 1), opacity 600ms ease-out"
              : "transform 1200ms cubic-bezier(0.4, 0, 0.2, 1), opacity 1100ms cubic-bezier(0.4, 0, 0.2, 1)",
          WebkitMaskImage:
            "radial-gradient(circle, rgba(0,0,0,1) 56%, rgba(0,0,0,0.85) 66%, rgba(0,0,0,0) 75%)",
          maskImage:
            "radial-gradient(circle, rgba(0,0,0,1) 56%, rgba(0,0,0,0.85) 66%, rgba(0,0,0,0) 75%)",
        }}
      />
    </div>
  );
}
