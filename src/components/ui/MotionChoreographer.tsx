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
      const root = rootRef.current;
      if (!root) return;

      const ctx = gsap.context(() => {
        const hasLandingHero = Boolean(root.querySelector(".line-1"));

        if (root.querySelector(".bf-nav")) {
          gsap.set(".bf-nav", { opacity: 0, y: -16 });
        }

        if (hasLandingHero) {
          gsap.set(".headline .word > span", { y: "105%" });
          if (root.querySelector("#inlineImg, #ideaPill")) {
            gsap.set("#inlineImg, #ideaPill", { scale: 0.9, opacity: 0 });
          }
          if (root.querySelector(".col-left > *, .col-right > *")) {
            gsap.set(".col-left > *, .col-right > *", { opacity: 0, y: 24 });
          }
          if (root.querySelector("#bigImage")) {
            gsap.set("#bigImage", { opacity: 0, y: 28, scale: 0.97 });
          }
          if (root.querySelector(".try-pill-wrap")) {
            gsap.set(".try-pill-wrap", { opacity: 0, y: -12 });
          }

          const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
          if (root.querySelector(".bf-nav")) {
            intro.to(".bf-nav", { opacity: 1, y: 0, duration: 0.55 }, 0.05);
          }
          intro
            .to(".line-1 .word > span", { y: "0%", duration: 0.75, stagger: 0.08 }, 0.16)
            .to(".line-2 .word > span", { y: "0%", duration: 0.75 }, 0.32);

          if (root.querySelector("#inlineImg")) {
            intro.to("#inlineImg", { scale: 1, opacity: 1, duration: 0.65, ease: "back.out(1.4)" }, 0.28);
          }
          if (root.querySelector("#ideaPill")) {
            intro.to("#ideaPill", { scale: 1, opacity: 1, duration: 0.65, ease: "back.out(1.4)" }, 0.42);
          }
          intro.to(".line-3 .word > span", { y: "0%", duration: 0.75, stagger: 0.08 }, 0.48);

          if (root.querySelector("#bigImage")) {
            intro.to("#bigImage", { opacity: 1, y: 0, scale: 1, duration: 0.85 }, 0.64);
          }
          if (root.querySelector(".try-pill-wrap")) {
            intro.to(".try-pill-wrap", { opacity: 1, y: 0, duration: 0.55 }, 0.76);
          }
          if (root.querySelector(".col-left > *")) {
            intro.to(".col-left > *", { opacity: 1, y: 0, duration: 0.65, stagger: 0.08 }, 0.72);
          }
          if (root.querySelector(".col-right > *")) {
            intro.to(".col-right > *", { opacity: 1, y: 0, duration: 0.65, stagger: 0.08 }, 0.78);
          }
        } else if (root.querySelector(".bf-nav")) {
          gsap.to(".bf-nav", { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" });
        }

        if (root.querySelector(".features-head")) {
          gsap.from(".features-head > *", {
            opacity: 0,
            y: 24,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: ".features-head", start: "top 85%", once: true },
          });
        }

        if (root.querySelector(".features-grid") && root.querySelector(".feat-card")) {
          gsap.from(".feat-card", {
            opacity: 0,
            y: 32,
            scale: 0.98,
            duration: 0.75,
            stagger: 0.09,
            ease: "power3.out",
            scrollTrigger: { trigger: ".features-grid", start: "top 82%", once: true },
          });
        }

        if (root.querySelector(".cta-section") && root.querySelector(".cta-obsidian")) {
          gsap.from(".cta-obsidian", {
            opacity: 0,
            y: 32,
            scale: 0.98,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: ".cta-section", start: "top 85%", once: true },
          });
        }

        const numEl = root.querySelector<HTMLElement>(".stat-count");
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
                duration: 1.2,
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
