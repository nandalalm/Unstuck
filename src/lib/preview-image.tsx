import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { industries, meta } from "@/content";
import type { Industry, SolutionTypeId } from "@/content/schema";

export const previewSize = { width: 1200, height: 630 };

/* Preview images cannot read CSS variables, so the tokens are repeated here. */
const typeColors: Record<SolutionTypeId, string> = {
  tool: "#cfe2da",
  automate: "#5a9c87",
  ai: "#0b3b36",
};

const font = (weight: number) => readFile(join(process.cwd(), `src/assets/fonts/HankenGrotesk-${weight}.ttf`));

function Row({ industry, height }: { industry: Industry; height: number }) {
  return (
    <div style={{ display: "flex", gap: 14 }}>
      {industry.areas.map((area) => (
        <div key={area.slug} style={{ display: "flex", flex: 1, gap: 3 }}>
          {area.problems.map((problem) => (
            <div key={problem.id} style={{ flex: 1, height, borderRadius: height > 20 ? 8 : 2, background: typeColors[problem.type] }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** One industry shows its own 25 marks. Without one, the image shows all ten rows. */
export async function previewImage({ title, note, industry }: { title: string; note: string; industry?: Industry }) {
  const [regular, semibold] = await Promise.all([font(400), font(600)]);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 64,
          background: "#fbfaf6",
          color: "#14211f",
          fontFamily: "Hanken",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: industry ? 108 : 78, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.04 }}>{title}</div>
          <div style={{ marginTop: 22, fontSize: 38, color: "#4a5a56" }}>{note}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          {industry ? (
            <Row industry={industry} height={104} />
          ) : (
            industries.map((item) => <Row key={item.slug} industry={item} height={11} />)
          )}
          {industry && <div style={{ marginTop: 20, fontSize: 34, fontWeight: 600 }}>{meta.name}</div>}
        </div>
      </div>
    ),
    {
      ...previewSize,
      fonts: [
        { name: "Hanken", data: regular, weight: 400 },
        { name: "Hanken", data: semibold, weight: 600 },
      ],
    },
  );
}
