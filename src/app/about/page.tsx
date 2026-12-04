import type { Metadata } from "next";
import { AboutView } from "@/components/about/AboutView";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why BewerbFlow exists: grounded OCR evidence, authentic German DIN 5008 business typography, strict privacy isolation, and < 4.5 MB PDF bundles for DACH careers.",
};

export default function AboutPage() {
  return <AboutView />;
}
