import { ImageResponse } from "next/og";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "edge";

export async function GET(_request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const supabase = createAdminClient();
  const { data } = await supabase.from("leaderboard_entries").select("*").eq("id", userId).single();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg,#07110d,#101820)",
          color: "white",
          padding: 64,
          fontFamily: "Inter, Arial, sans-serif"
        }}
      >
        <div style={{ fontSize: 30, color: "#55f047", fontWeight: 900 }}>WorldCup 2026</div>
        <div>
          <div style={{ fontSize: 72, fontWeight: 900 }}>{data?.display_name ?? data?.username ?? "Hincha"}</div>
          <div style={{ display: "flex", gap: 24, marginTop: 28 }}>
            <Metric label="Puesto" value={`#${data?.rank ?? "-"}`} />
            <Metric label="Puntos" value={String(data?.total_points ?? 0)} />
            <Metric label="Exactos" value={String(data?.exact_scores ?? 0)} />
          </div>
        </div>
        <div style={{ fontSize: 26, color: "#c8d2cc" }}>Pronostica. Puntúa. Sube.</div>
      </div>
    ),
    {
      width: 1200,
      height: 630
    }
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        border: "1px solid rgba(255,255,255,0.16)",
        borderRadius: 12,
        padding: "22px 30px",
        background: "rgba(255,255,255,0.08)"
      }}
    >
      <div style={{ fontSize: 24, color: "#a7b4ad", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 58, color: "#55f047", fontWeight: 900 }}>{value}</div>
    </div>
  );
}
