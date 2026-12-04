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

      const cleanups: Array<() => void> = [];

      const ctx = gsap.context(() => {
        const hasLandingHero = Boolean(root.querySelector(".line-1"));

        if (root.querySelector(".bf-nav")) {
          gsap.set(".bf-nav", { opacity: 0, y: -14 });
        }

        if (hasLandingHero) {
          if (root.querySelector(".headline .word > span")) {
            gsap.set(".headline .word > span", { y: "105%" });
          }
          if (root.querySelector("#inlineImg, #ideaPill")) {
            gsap.set("#inlineImg, #ideaPill", { scale: 0.85, opacity: 0 });
          }
          if (root.querySelector("#bigImage")) {
            gsap.set("#bigImage", { opacity: 0, y: 28, scale: 0.985 });
          }

          const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
          if (root.querySelector(".bf-nav")) {
            intro.to(".bf-nav", { opacity: 1, y: 0, duration: 0.5 }, 0.04);
          }
          if (root.querySelector(".line-1 .word > span")) {
            intro.to(".line-1 .word > span", { y: "0%", duration: 0.72, stagger: 0.08 }, 0.14);
          }
          if (root.querySelector("#inlineImg")) {
            intro.to("#inlineImg", { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(1.4)" }, 0.28);
          }
          if (root.querySelector(".line-2 .word > span")) {
            intro.to(".line-2 .word > span", { y: "0%", duration: 0.72 }, 0.34);
          }
          if (root.querySelector("#ideaPill")) {
            intro.to("#ideaPill", { scale: 1, opacity: 1, duration: 0.7, ease: "back.out(1.4)" }, 0.42);
          }
          if (root.querySelector(".line-3 .word > span")) {
            intro.to(".line-3 .word > span", { y: "0%", duration: 0.72, stagger: 0.08 }, 0.48);
          }
          if (root.querySelector("#bigImage")) {
            intro.to("#bigImage", { opacity: 1, y: 0, scale: 1, duration: 0.75 }, 0.62);
          }
        } else if (root.querySelector(".bf-nav")) {
          gsap.to(".bf-nav", { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" });
        }

        // Tactile hover micro-interactions matching inspired design (#inlineImg & #ideaPill)
        const inlineImg = root.querySelector<HTMLElement>("#inlineImg");
        if (inlineImg) {
          const onEnter = () => {
            gsap.to(inlineImg, { scale: 1.08, rotation: 4, duration: 0.4, ease: "back.out(1.6)" });
          };
          const onLeave = () => {
            gsap.to(inlineImg, { scale: 1, rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" });
          };
          inlineImg.addEventListener("mouseenter", onEnter);
          inlineImg.addEventListener("mouseleave", onLeave);
          cleanups.push(() => {
            inlineImg.removeEventListener("mouseenter", onEnter);
            inlineImg.removeEventListener("mouseleave", onLeave);
          });
        }

        const ideaPill = root.querySelector<HTMLElement>("#ideaPill");
        if (ideaPill) {
          const orb = ideaPill.querySelector<HTMLElement>(".orb");
          const onEnter = () => {
            gsap.to(ideaPill, { scale: 1.06, rotation: -3, duration: 0.4, ease: "back.out(1.6)" });
            if (orb) {
              gsap.to(orb, { rotation: "+=360", duration: 0.8, ease: "power2.inOut" });
            }
          };
          const onLeave = () => {
            gsap.to(ideaPill, { scale: 1, rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.6)" });
          };
          ideaPill.addEventListener("mouseenter", onEnter);
          ideaPill.addEventListener("mouseleave", onLeave);
          cleanups.push(() => {
            ideaPill.removeEventListener("mouseenter", onEnter);
            ideaPill.removeEventListener("mouseleave", onLeave);
          });
        }

        // Mouse parallax on floating spheres behind the A4 paper (composes cleanly via CSS `translate`)
        const stage = root.querySelector<HTMLElement>("#paperStage");
        if (stage) {
          const orbs = Array.from(stage.querySelectorAll<HTMLElement>(".showcase-orb"));
          const onMove = (e: MouseEvent) => {
            const rect = stage.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            orbs.forEach((sp, i) => {
              const depth = 12 + (i % 3) * 7;
              sp.style.translate = `${(nx * depth).toFixed(1)}px ${(ny * depth).toFixed(1)}px`;
            });
          };
          const onLeave = () => {
            orbs.forEach((sp) => {
              sp.style.translate = "0px 0px";
            });
          };
          stage.addEventListener("mousemove", onMove);
          stage.addEventListener("mouseleave", onLeave);
          cleanups.push(() => {
            stage.removeEventListener("mousemove", onMove);
            stage.removeEventListener("mouseleave", onLeave);
          });
        }

        if (root.querySelector(".features-head")) {
          gsap.from(".features-head > *", {
            opacity: 0,
            y: 22,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: ".features-head", start: "top 85%", once: true },
          });
        }

        if (root.querySelector(".features-grid") && root.querySelector(".feat-card")) {
          gsap.from(".feat-card", {
            opacity: 0,
            y: 28,
            scale: 0.985,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: ".features-grid", start: "top 82%", once: true },
          });
        }

        if (root.querySelector(".cta-section") && root.querySelector(".cta-obsidian")) {
          gsap.from(".cta-obsidian", {
            opacity: 0,
            y: 28,
            scale: 0.985,
            duration: 0.75,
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
                duration: 1.1,
                ease: "power2.out",
                onUpdate: () => {
                  if (span) span.textContent = Math.floor(obj.v).toLocaleString();
                },
              });
            },
          });
        }
      }, rootRef);

      return () => {
        cleanups.forEach((fn) => fn());
        ctx.revert();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
