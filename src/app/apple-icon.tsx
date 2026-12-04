import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#efede8",
        }}
      >
        <svg width="160" height="160" viewBox="0 0 40 40" fill="none">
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
      </div>
    ),
    { ...size }
  );
}
