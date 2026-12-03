import { ImageResponse } from "next/og";

export const alt = "Khubaib Salman, Mechatronics Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 96px",
        background: "#0b0d14",
        color: "#eef0f5",
      }}
    >
      <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: -2, lineHeight: 1.05 }}>
        Engr. Khubaib Salman
      </div>
      <div style={{ marginTop: 28, fontSize: 40, color: "#6db3f2" }}>Mechatronics Engineer</div>
      <div style={{ marginTop: 20, fontSize: 28, color: "#a3a9b8" }}>
        Robotics · Automation · Embedded systems
      </div>
    </div>,
    size
  );
}
