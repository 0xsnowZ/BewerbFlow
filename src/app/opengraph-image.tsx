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
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.5 6.5H13.0C17.0 6.5 19.0 8.8 19.0 12.2C19.0 14.9 17.8 16.6 16.3 17.6C18.3 18.8 19.7 20.9 19.7 24.3C19.7 29.9 16.9 33.5 12.5 33.5H5.5V6.5ZM10.1 10.6V16.1H12.5C14.2 10.6 14.9 11.7 14.9 13.3C14.9 15.0 14.2 16.1 12.5 16.1H10.1ZM10.1 21.3V28.9H13.1C15.1 28.9 15.8 27.4 15.8 25.1C15.8 22.8 15.0 21.3 13.1 21.3H10.1Z"
                fill="#0d0d10"
              />
              <path d="M20.2 20.8H32.2L28.4 25.0H24.8V29.0L20.2 33.5V20.8Z" fill="#0d0d10" />
              <path d="M20.2 20.0V11.6L25.4 6.5V12.6L20.2 20.0Z" fill="#83a356" />
              <path d="M25.4 6.5H35.0L25.4 12.6V6.5Z" fill="#556e32" />
              <path d="M20.2 20.0L25.4 12.6L35.0 6.5L30.6 12.9L20.2 20.0Z" fill="#bfd58f" />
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
