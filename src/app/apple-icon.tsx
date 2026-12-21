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
          background: "#0f1411",
          color: "#d8ad57",
          fontSize: 120,
          fontWeight: 700,
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: 70,
            border: "8px solid #d8ad57",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          S
        </div>
      </div>
    ),
    size,
  );
}
