"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function MotionChoreographer({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // Initial hidden/offstage states matching bold-modern inspiration
        gsap.set(".bf-nav", { opacity: 0, y: -18 });
        gsap.set(".headline .word > span", { y: "105%" });
        gsap.set("#inlineImg, #ideaPill", { scale: 0 });
        gsap.set(".col-left > *, .col-right > *", { opacity: 0, y: 28 });
        gsap.set("#bigImage", { opacity: 0, y: 36, scale: 0.95 });
        gsap.set(".try-pill-wrap", { opacity: 0, y: -18 });
        gsap.set(".sphere", { scale: 0, opacity: 0 });

        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .to(".bf-nav", { opacity: 1, y: 0, duration: 0.7 }, 0.08)
          .to(".line-1 .word > span", { y: "0%", duration: 0.85, stagger: 0.09 }, 0.22)
          .to(".line-2 .word > span", { y: "0%", duration: 0.85 }, 0.42)
          .to("#inlineImg", { scale: 1, duration: 0.85, ease: "back.out(1.6)" }, 0.38)
          .to("#ideaPill", { scale: 1, duration: 0.85, ease: "back.out(1.6)" }, 0.56)
          .to(".line-3 .word > span", { y: "0%", duration: 0.85, stagger: 0.09 }, 0.62)
          .to("#bigImage", { opacity: 1, y: 0, scale: 1, duration: 1.0, ease: "back.out(1.3)" }, 0.82)
          .to(
            ".sphere",
            { scale: 1, opacity: 1, duration: 0.75, stagger: 0.06, ease: "back.out(1.6)" },
            1.0
          )
          .to(".try-pill-wrap", { opacity: 1, y: 0, duration: 0.65, ease: "back.out(1.6)" }, 1.15)
          .to(".col-left > *", { opacity: 1, y: 0, duration: 0.75, stagger: 0.1 }, 1.05)
          .to(".col-right > *", { opacity: 1, y: 0, duration: 0.75, stagger: 0.1 }, 1.12);

        // Scroll choreography (runs once — calm resting state with zero endless loops)
        gsap.from(".features-head > *", {
          opacity: 0,
          y: 28,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".features-head", start: "top 85%", once: true },
        });

        gsap.from(".feat-card", {
          opacity: 0,
          y: 44,
          scale: 0.97,
          duration: 0.85,
          stagger: 0.1,
          ease: "back.out(1.3)",
          scrollTrigger: { trigger: ".features-grid", start: "top 82%", once: true },
        });

        gsap.from(".cta-obsidian", {
          opacity: 0,
          y: 44,
          scale: 0.98,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: { trigger: ".cta-section", start: "top 85%", once: true },
        });

        // Counter animation
        const numEl = document.querySelector<HTMLElement>(".stat-count");
        if (numEl) {
          const target = parseFloat(numEl.dataset.count || "120");
          const span = numEl.querySelector("span");
          ScrollTrigger.create({
            trigger: numEl,
            start: "top 88%",
            once: true,
            onEnter: () => {
              const obj = { v: 0 };
              gsap.to(obj, {
                v: target,
                duration: 1.5,
                ease: "power2.out",
                onUpdate: () => {
                  if (span) span.textContent = Math.floor(obj.v).toLocaleString();
                },
              });
            },
          });
        }
      }, rootRef);

      return () => ctx.revert();
    });

    return () => {
      mm.revert();
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
