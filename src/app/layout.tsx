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
    default: "BewerbFlow — German Application Studio & Cover Letter SaaS",
    template: "%s | BewerbFlow",
  },
  description:
    "Transform AutoAzubi leads and certificates into flawless German cover letters, CVs, work portfolios, and compressed PDF application bundles.",
  keywords: [
    "BewerbFlow",
    "German Application Studio",
    "Motivationsschreiben",
    "Lebenslauf",
    "Ausbildung Bewerbung",
    "AutoAzubi",
    "Bewerbung PDF",
  ],
  openGraph: {
    title: "BewerbFlow — German Application Studio",
    description:
      "Turn raw certificates and AutoAzubi leads into tailored German cover letters, CVs, and < 4.5 MB PDF bundles.",
    siteName: "BewerbFlow",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BewerbFlow — German Application Studio",
    description:
      "Verified cover letters, CV OCR Vault, and staggered outreach.",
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
