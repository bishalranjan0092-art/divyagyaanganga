"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [phase, setPhase] = useState<"start" | "zoom" | "dissolve" | "done">("start");

  useEffect(() => {
    const pageContent = document.getElementById("dgg-page-content");

    if (sessionStorage.getItem("dgg_splash_seen")) {
      if (pageContent) {
        pageContent.style.transform = "scale(1)";
        pageContent.style.opacity = "1";
      }
      setPhase("done");
      return;
    }

    // Initial state: page pehle thoda bada aur halka hidden rahega
    if (pageContent) {
      pageContent.style.transition = "none";
      pageContent.style.transform = "scale(1.12)";
      pageContent.style.transformOrigin = "center center";
      pageContent.style.opacity = "0";
    }

    // Phase 1: Logo bilkul zero se dheere-dheere full bada hoga (2.5s)
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPhase("zoom");
      });
    });

    // Phase 2: Logo dissolve hoga + neeche ka page bade se chhota (1.12 → 1) hokar fit hoga
    const dissolveTimer = setTimeout(() => {
      setPhase("dissolve");
      if (pageContent) {
        pageContent.style.transition =
          "transform 1500ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1300ms ease-out";
        pageContent.style.transform = "scale(1)";
        pageContent.style.opacity = "1";
      }
    }, 2600);

    // Phase 3: Clean finish
    const doneTimer = setTimeout(() => {
      if (pageContent) {
        pageContent.style.transform = "";
        pageContent.style.transition = "";
      }
      sessionStorage.setItem("dgg_splash_seen", "1");
      setPhase("done");
    }, 4200);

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
        transition: "opacity 1400ms cubic-bezier(0.4, 0, 0.2, 1)",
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
              ? "scale(1.05)"
              : "scale(1.35)",
          opacity: phase === "start" ? 0 : phase === "zoom" ? 1 : 0,
          transition:
            phase === "zoom"
              ? "transform 2500ms cubic-bezier(0.16, 1, 0.3, 1), opacity 900ms ease-out"
              : "transform 1400ms ease-in-out, opacity 1400ms ease-in-out",
        }}
      />

      {/* Logo: Slow 0.05 → 1.06 zoom, then dissolve out */}
      <img
        src="/images/logo.webp"
        alt="Divya Gyaan Ganga"
        className="relative z-10 w-[86vmin] h-[86vmin] max-w-[92vw] max-h-[92vh] object-contain will-change-transform"
        style={{
          transform:
            phase === "start"
              ? "scale(0.05)"
              : phase === "zoom"
              ? "scale(1.06)"
              : "scale(1.28)",
          opacity: phase === "start" ? 0 : phase === "zoom" ? 1 : 0,
          transition:
            phase === "zoom"
              ? "transform 2500ms cubic-bezier(0.16, 1, 0.3, 1), opacity 750ms ease-out"
              : "transform 1400ms cubic-bezier(0.4, 0, 0.2, 1), opacity 1300ms cubic-bezier(0.4, 0, 0.2, 1)",
          WebkitMaskImage:
            "radial-gradient(circle, rgba(0,0,0,1) 56%, rgba(0,0,0,0.85) 66%, rgba(0,0,0,0) 75%)",
          maskImage:
            "radial-gradient(circle, rgba(0,0,0,1) 56%, rgba(0,0,0,0.85) 66%, rgba(0,0,0,0) 75%)",
        }}
      />
    </div>
  );
}
