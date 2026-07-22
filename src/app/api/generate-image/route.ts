import { NextRequest, NextResponse } from "next/server";

// POST /api/generate-image
// Body: { prompt: string; style?: string; width?: number; height?: number }
// Returns: { imageUrl: string } — base64 data URL  OR  { error: string }
//
// Uses Stability AI (Stable Diffusion) if STABILITY_API_KEY is set,
// otherwise falls back to the PABU backend /chat/image endpoint.

export async function POST(req: NextRequest) {
  const { prompt, style = "anime", width = 512, height = 512 } = await req.json() as {
    prompt: string;
    style?: string;
    width?: number;
    height?: number;
  };

  if (!prompt?.trim()) {
    return NextResponse.json({ error: "prompt is required" }, { status: 400 });
  }

  const stabilityKey = process.env.STABILITY_API_KEY;
  const pabuApi = process.env.NEXT_PUBLIC_PABU_API ?? process.env.PABU_API ?? "http://localhost:8000";

  // ── Path 1: Stability AI ──────────────────────────────────────────────
  if (stabilityKey) {
    try {
      const styledPrompt = `${prompt}, ${style} style, high quality, detailed illustration`;
      const res = await fetch(
        "https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${stabilityKey}`,
          },
          body: JSON.stringify({
            text_prompts: [
              { text: styledPrompt, weight: 1 },
              { text: "blurry, low quality, watermark, text, logo", weight: -1 },
            ],
            cfg_scale: 7,
            height: Math.min(height, 1024),
            width: Math.min(width, 1024),
            samples: 1,
            steps: 30,
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        console.error("[generate-image] Stability AI error:", errText);
        // fall through to PABU fallback
      } else {
        const data = (await res.json()) as { artifacts: { base64: string }[] };
        const b64 = data?.artifacts?.[0]?.base64;
        if (b64) {
          return NextResponse.json({ imageUrl: `data:image/png;base64,${b64}` });
        }
      }
    } catch (err) {
      console.error("[generate-image] Stability AI fetch failed:", err);
      // fall through to PABU fallback
    }
  }

  // ── Path 2: PABU backend /chat/image ─────────────────────────────────
  try {
    const res = await fetch(`${pabuApi}/chat/image`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, style }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: `PABU /chat/image failed: ${errText}` }, { status: 502 });
    }

    const data = (await res.json()) as { image_url?: string; imageUrl?: string; base64?: string };
    const imageUrl = data.image_url ?? data.imageUrl ?? (data.base64 ? `data:image/png;base64,${data.base64}` : null);

    if (!imageUrl) {
      return NextResponse.json({ error: "No image returned from PABU" }, { status: 502 });
    }

    return NextResponse.json({ imageUrl });
  } catch (err) {
    console.error("[generate-image] PABU fallback failed:", err);
    return NextResponse.json(
      { error: "Image generation unavailable. Start the PABU backend or set STABILITY_API_KEY." },
      { status: 503 }
    );
  }
}
