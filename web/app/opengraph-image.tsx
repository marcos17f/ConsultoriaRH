import { ImageResponse } from "next/og";
import { getSettings } from "@/lib/api";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Imagem de compartilhamento";

// Fallback gerado quando og_image_url não está configurada nas configurações.
export default async function Image() {
  const s = await getSettings();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0f766e", color: "#fff" }}>
        <div style={{ fontSize: 84, fontWeight: 800 }}>{s.brand_name}</div>
        <div style={{ marginTop: 24, fontSize: 40, color: "#d3f0ec" }}>{s.tagline}</div>
      </div>
    ),
    size,
  );
}
