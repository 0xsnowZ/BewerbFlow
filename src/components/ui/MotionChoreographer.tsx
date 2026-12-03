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

        // Subtle continuous ambient bobbing (marketing canvas only)
        gsap.to("#inlineImg", {
          y: "+=6",
          rotation: 2,
          duration: 2.8,
          delay: 1.7,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        gsap.to("#ideaPill", {
          y: "+=5",
          rotation: -1.5,
          duration: 3.2,
          delay: 1.9,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        document.querySelectorAll<HTMLElement>(".sphere").forEach((sp, i) => {
          gsap.to(sp, {
            y: `+=${4 + (i % 3) * 3}`,
            x: `+=${(i % 2 === 0 ? 1 : -1) * 4}`,
            rotation: `+=${i % 2 === 0 ? 3 : -3}`,
            duration: 3.4 + (i % 3) * 0.5,
            delay: 1.8 + i * 0.1,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        });

        // Scroll choreography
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

    // Mouse parallax inside showcase card (lightweight rAF lerp)
    const bigImg = document.getElementById("bigImage");
    let rafId = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;

    const handleMove = (e: MouseEvent) => {
      if (!bigImg) return;
      const r = bigImg.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    const handleLeave = () => {
      mx = 0;
      my = 0;
    };

    const tick = () => {
      tx += (mx - tx) * 0.06;
      ty += (my - ty) * 0.06;
      document.querySelectorAll<HTMLElement>("#bigImage .sphere").forEach((sp, i) => {
        const depth = 7 + (i % 3) * 4;
        sp.style.translate = `${(tx * depth).toFixed(2)}px ${(ty * depth).toFixed(2)}px`;
      });
      rafId = requestAnimationFrame(tick);
    };

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (bigImg && !prefersReduced) {
      bigImg.addEventListener("mousemove", handleMove);
      bigImg.addEventListener("mouseleave", handleLeave);
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      mm.revert();
      if (bigImg) {
        bigImg.removeEventListener("mousemove", handleMove);
        bigImg.removeEventListener("mouseleave", handleLeave);
      }
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
