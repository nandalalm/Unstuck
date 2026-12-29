import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", gap: 22, width: "100%", height: "100%", background: "#0b3b36", alignItems: "center", justifyContent: "center" }}>
        {["#c3d3cd", "#5f9188", "#f4f0e6"].map((color) => (
          <div key={color} style={{ width: 22, height: 90, background: color }} />
        ))}
      </div>
    ),
    size,
  );
}
