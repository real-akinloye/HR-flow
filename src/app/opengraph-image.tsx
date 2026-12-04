import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "HR/FLOW — People, Connected";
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
          padding: "64px 72px",
          background:
            "radial-gradient(circle at 85% 15%, rgba(212, 138, 91, 0.22), transparent 45%), linear-gradient(135deg, #110d0b 0%, #1c1512 55%, #120e0c 100%)",
          color: "#f5efe9",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand row */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "76px",
              height: "76px",
              borderRadius: "18px",
              background: "linear-gradient(135deg, #d48a5b 0%, #8c4f2b 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "30px",
              fontWeight: 800,
              color: "#140e0b",
              letterSpacing: "-0.03em",
              boxShadow: "0 12px 32px rgba(212, 138, 91, 0.25)",
            }}
          >
            H/F
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                fontSize: "42px",
                fontWeight: 800,
                letterSpacing: "0.02em",
              }}
            >
              <span>HR</span>
              <span style={{ color: "#d48a5b", margin: "0 2px" }}>/</span>
              <span>FLOW</span>
            </div>
            <div
              style={{
                fontSize: "14px",
                fontWeight: 700,
                letterSpacing: "0.24em",
                color: "#b7a79a",
              }}
            >
              PEOPLE, CONNECTED
            </div>
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              maxWidth: "920px",
            }}
          >
            Modern HR, Attendance &amp; Internal Communication
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#c9bcb1",
              maxWidth: "820px",
              lineHeight: 1.4,
            }}
          >
            Manage employees, hierarchical departments, leave approvals, and
            privacy-first team messaging in one workspace.
          </div>
        </div>

        {/* Bottom pills */}
        <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
          {[
            "Role-Based Access",
            "Department Hierarchy",
            "Attendance & Leave",
            "Private Messaging",
          ].map((label) => (
            <div
              key={label}
              style={{
                padding: "10px 18px",
                borderRadius: "10px",
                border: "1px solid rgba(212, 138, 91, 0.35)",
                background: "rgba(255, 255, 255, 0.04)",
                fontSize: "16px",
                fontWeight: 600,
                color: "#e8dcd2",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
