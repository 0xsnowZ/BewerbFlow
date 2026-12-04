import type { Metadata } from "next";
import { AboutView } from "@/components/about/AboutView";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why BewerbFlow exists: verified certificate OCR, clean German business letter formatting, strict privacy isolation, and < 4.5 MB PDF bundles for DACH careers.",
};

export default function AboutPage() {
  return <AboutView />;
}
