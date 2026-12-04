import { ImageResponse } from "next/og";

export const alt = "BewerbFlow — DIN 5008 Auto-Bewerbung Studio & Career SaaS";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background: "linear-gradient(155deg, #f4f1ec 0%, #eae7df 60%, #dfdacf 100%)",
          color: "#0d0d10",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        {/* Top lockup */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <svg width="64" height="64" viewBox="0 0 40 40" fill="none">
              <rect x="1" y="1" width="38" height="38" rx="11" fill="#0d0d10" />
              <path
                d="M11 7.5H21.2L26.5 12.8V29.5C26.5 30.6046 25.6046 31.5 24.5 31.5H11C9.89543 31.5 9 30.6046 9 29.5V9.5C9 8.39543 9.89543 7.5 11 7.5Z"
                fill="#fafaf7"
              />
              <path d="M21.2 7.5V12.8H26.5L21.2 7.5Z" fill="#dad6c9" />
              <rect x="12" y="13.5" width="7.2" height="2" rx="1" fill="#0d0d10" />
              <rect x="12" y="17.5" width="11" height="2" rx="1" fill="#9a9890" />
              <rect x="12" y="21.5" width="7.5" height="2" rx="1" fill="#9a9890" />
              <circle cx="27" cy="27" r="8.6" fill="#0d0d10" />
              <circle cx="27" cy="27" r="6.8" fill="#bfd58f" />
              <path
                d="M24 27.1L26.1 29.2L30.2 24.8"
                stroke="#0d0d10"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div style={{ display: "flex", fontSize: "40px", fontWeight: 800, letterSpacing: "-0.03em" }}>
              <span>Bewerb</span>
              <span style={{ color: "#5c7838", fontWeight: 600 }}>Flow</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "#0d0d10",
              color: "#bfd58f",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            DIN 5008 · EN / DE / AR
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div style={{ fontSize: "68px", fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.04em" }}>
            Turn Every Lead Into Hired Results.
          </div>
          <div style={{ fontSize: "27px", color: "#43413c", lineHeight: 1.4 }}>
            Grounded Motivationsschreiben, Lebenslauf, OCR Vault &amp; compressed PDF bundles built for German Ausbildung HR.
          </div>
        </div>

        {/* Bottom badges */}
        <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
          {["Certificate OCR Vault", "DIN 5008 Live Studio", "< 4.5 MB PDF Compiler", "Safe Drip CRM"].map((pill) => (
            <div
              key={pill}
              style={{
                display: "flex",
                padding: "12px 22px",
                borderRadius: "999px",
                background: "#ffffff",
                border: "1px solid #dad6c9",
                fontSize: "19px",
                fontWeight: 600,
              }}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
