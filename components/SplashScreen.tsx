"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [phase, setPhase] = useState<"start" | "zoom" | "dissolve" | "done">("start");

  useEffect(() => {
    const pageContent = document.getElementById("dgg-page-content");

    if (sessionStorage.getItem("dgg_splash_seen")) {
      if (pageContent) {
        pageContent.style.transform = "";
        pageContent.style.opacity = "1";
      }
      setPhase("done");
      return;
    }

    // Subtle start: page sirf halka sa 1.025 par rahega, forced nahi lagega
    if (pageContent) {
      pageContent.style.transition = "none";
      pageContent.style.transform = "scale(1.025)";
      pageContent.style.transformOrigin = "center center";
      pageContent.style.opacity = "1";
    }

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhase("zoom");
      });
    });

    // Logo dissolve hote hi page gently 1.025 -> 1 par settle hoga
    const dissolveTimer = setTimeout(() => {
      setPhase("dissolve");
      if (pageContent) {
        pageContent.style.transition =
          "transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)";
        pageContent.style.transform = "scale(1)";
      }
    }, 2200);

    const doneTimer = setTimeout(() => {
      if (pageContent) {
        pageContent.style.transform = "";
        pageContent.style.transition = "";
      }
      sessionStorage.setItem("dgg_splash_seen", "1");
      setPhase("done");
    }, 3700);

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
        className="absolute w-[95vmin] h-[95vmin] rounded-full bg-[#C28E36]/20 blur-3xl"
        style={{
          transform:
            phase === "start"
              ? "scale(0.1)"
              : phase === "zoom"
              ? "scale(1.04)"
              : "scale(1.2)",
          opacity: phase === "start" ? 0 : phase === "zoom" ? 1 : 0,
          transition:
            phase === "zoom"
              ? "transform 2200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 800ms ease-out"
              : "transform 1200ms ease-in-out, opacity 1200ms ease-in-out",
        }}
      />

      {/* Logo: Smooth 0.05 → 1.04 zoom, then natural cross-dissolve */}
      <img
        src="/images/logo.webp"
        alt="Divya Gyaan Ganga"
        className="relative z-10 w-[86vmin] h-[86vmin] max-w-[92vw] max-h-[92vh] object-contain will-change-transform"
        style={{
          transform:
            phase === "start"
              ? "scale(0.05)"
              : phase === "zoom"
              ? "scale(1.04)"
              : "scale(1.12)",
          opacity: phase === "start" ? 0 : phase === "zoom" ? 1 : 0,
          transition:
            phase === "zoom"
              ? "transform 2200ms cubic-bezier(0.16, 1, 0.3, 1), opacity 700ms ease-out"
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
