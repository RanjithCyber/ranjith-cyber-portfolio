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
          backgroundColor: "#070709",
          border: "6px solid #252731",
          borderRadius: 42,
        }}
      >
        <div
          style={{
            width: 112,
            height: 132,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(145deg, #E50914 0%, #C80F35 56%, #00F0FF 100%)",
            border: "4px solid #00F0FF",
            borderRadius: "38px 38px 58px 58px",
            boxShadow: "0 0 22px rgba(0, 240, 255, 0.42)",
          }}
        >
          <div
            style={{
              width: 92,
              height: 112,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid rgba(255, 255, 255, 0.46)",
              borderRadius: "30px 30px 48px 48px",
              color: "#FFFFFF",
              fontFamily: "Arial, Helvetica, sans-serif",
              fontSize: 88,
              fontWeight: 900,
              lineHeight: 1,
            }}
          >
            R
          </div>
        </div>
      </div>
    ),
    size
  );
}
