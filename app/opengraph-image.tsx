import { ImageResponse } from "next/og";
import { WARD_NAME } from "@/lib/config";

export const alt = `${WARD_NAME} Sacrament Meeting Planner`;
export const size = {
  width: 1200,
  height: 630,
};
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
          padding: "64px",
          background: "linear-gradient(135deg, #f4f7f8 0%, #e4eff2 100%)",
          color: "#1b2a30",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "9999px",
              background: "#b25e2a",
            }}
          />
          <span
            style={{
              fontSize: "24px",
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#b25e2a",
              fontFamily: "sans-serif",
            }}
          >
            Sunday Programs
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 700,
              lineHeight: 1.1,
              color: "#1f5f6b",
            }}
          >
            {WARD_NAME}
          </div>
          <div
            style={{
              fontSize: "42px",
              fontWeight: 600,
              color: "#1b2a30",
            }}
          >
            Sacrament Meeting Planner
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#5d7078",
              fontFamily: "sans-serif",
              maxWidth: "900px",
            }}
          >
            Weekly sacrament meeting agendas, hymns, speakers, and ward
            business.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #d9e3e6",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#5d7078",
            fontFamily: "sans-serif",
          }}
        >
          <span>sacrament-meetings-v2.vercel.app</span>
          <span style={{ color: "#1f5f6b", fontWeight: 600 }}>
            WDD430 Full-Stack App
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
