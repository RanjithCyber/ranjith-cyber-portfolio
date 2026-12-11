import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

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
        }}
      >
        <svg width="164" height="164" viewBox="0 0 64 64" fill="none">
          <defs>
            <linearGradient id="crimsonBlade" x1="7" y1="8" x2="37" y2="56" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FF3945" />
              <stop offset="1" stopColor="#E50914" />
            </linearGradient>
            <linearGradient id="cyanBlade" x1="57" y1="8" x2="28" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7BFAFF" />
              <stop offset="1" stopColor="#00F0FF" />
            </linearGradient>
          </defs>
          <path
            d="M32 3 57 17v29L32 61 7 46V17L32 3Z"
            fill="#070709"
            stroke="#E8FCFF"
            strokeOpacity=".7"
            strokeWidth="1.5"
          />
          <path
            d="M32 4 8 18v27l24 15V45L18 37V26l14-8V4Z"
            fill="url(#crimsonBlade)"
          />
          <path
            d="m32 4 24 14v27L32 60V45l14-8V26l-14-8V4Z"
            fill="url(#cyanBlade)"
          />
          <path
            d="m32 17 12 7v14l-12 8-12-8V24l12-7Z"
            fill="#070709"
            stroke="#D6FCFF"
            strokeOpacity=".75"
            strokeWidth="1.25"
          />
          <path
            d="M24 24h9.5c5.1 0 8 2.7 8 6.8 0 3.2-1.6 5.4-4.5 6.4L44 45h-6.5l-6-7.1h-2V45H24V24Zm5.5 4.8v4.4h4c1.7 0 2.6-.7 2.6-2.2 0-1.4-.9-2.2-2.6-2.2h-4Z"
            fill="#F5FEFF"
          />
          <circle cx="42" cy="21" r="5" fill="#00F0FF" fillOpacity=".26" />
          <circle cx="42" cy="21" r="2.35" fill="#FFFFFF" />
        </svg>
      </div>
    ),
    size
  );
}
