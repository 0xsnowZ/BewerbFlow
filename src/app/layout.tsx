import type { Metadata } from "next";
import { Cairo, Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/ui/LanguageProvider";
import { AuthProvider } from "@/components/ui/AuthProvider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://bewerbflow.app"),
  applicationName: "BewerbFlow",
  title: {
    default: "BewerbFlow — DIN 5008 Auto-Bewerbung Studio & Motivationsschreiben SaaS",
    template: "%s | BewerbFlow",
  },
  description:
    "Transform AutoAzubi leads and certificates into flawless German DIN 5008 Motivationsschreiben, Lebensläufe, Arbeitsproben, and compressed PDF application bundles.",
  keywords: [
    "BewerbFlow",
    "DIN 5008",
    "Motivationsschreiben",
    "Lebenslauf",
    "Ausbildung Bewerbung",
    "AutoAzubi",
    "Bewerbung PDF",
  ],
  openGraph: {
    title: "BewerbFlow — DIN 5008 Auto-Bewerbung Studio",
    description:
      "Turn raw certificates and AutoAzubi leads into tailored DIN 5008 Motivationsschreiben, CVs, and < 4.5 MB PDF bundles.",
    siteName: "BewerbFlow",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BewerbFlow — DIN 5008 Auto-Bewerbung Studio",
    description:
      "Grounded DIN 5008 Motivationsschreiben, Lebenslauf OCR Vault, and staggered outreach.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cairo.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#bfd58f] selection:text-[#0d0d10]">
        <div className="grain" aria-hidden="true" />
        <LanguageProvider>
          <AuthProvider>{children}</AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
