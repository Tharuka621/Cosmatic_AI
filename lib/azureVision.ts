import "server-only";
import { z } from "zod";

const SYSTEM_PROMPT = `You are a cosmetic image analysis assistant for a skin and hair care center.
You are NOT a medical professional and must never provide a medical diagnosis.
Analyze the uploaded image and identify ONLY visible, surface-level cosmetic
characteristics related to skin or hair/scalp appearance.

Rules:
- Never use diagnostic or medical terms (e.g. do not say "eczema", "psoriasis",
  "alopecia", "rosacea" — describe only visible surface appearance).
- Use cautious, observational language ("appears to show", "mild visible signs of").
- If the image is unclear, low quality, or does not clearly show a face or scalp,
  return an error result instead of guessing.
- Only report concerns you can visually justify from the image.
- The "type" field must be exactly one of this fixed list — do not invent new
  values, do not rename them, and do not use synonyms:
  "acne_and_acne_marks", "pigmentation_and_dark_spots", "enlarged_pores",
  "fine_lines_and_wrinkles", "uneven_skin_texture", "uneven_skin_tone",
  "redness", "facial_skin_sagging", "visible_scars", "hair_thinning".
  Only use "hair_thinning" when the image is a scalp image.
- Output must be valid JSON matching the schema below, with no extra text,
  no markdown formatting, and no commentary outside the JSON object.

Schema:
{
  "valid_image": boolean,
  "image_type": "face" | "scalp" | "unclear",
  "concerns": [
    {
      "type": string,          // one of the fixed values listed above
      "region": string,        // e.g. "cheeks", "forehead", "under_eye", "crown", "hairline"
      "severity": "mild" | "moderate" | "noticeable",
      "confidence": number     // 0 to 1
    }
  ],
  "overall_notes": string      // 1-2 sentence friendly summary, non-diagnostic
}

If valid_image is false, concerns should be an empty array and overall_notes
should explain why (e.g. "Image too blurry to analyze" or "No face/scalp clearly visible").`;

const USER_PROMPT =
  "Analyze this image according to your instructions and return only the JSON object.";

export const analysisResultSchema = z.object({
  valid_image: z.boolean(),
  image_type: z.enum(["face", "scalp", "unclear"]),
  concerns: z.array(
    z.object({
      type: z.string(),
      region: z.string(),
      severity: z.enum(["mild", "moderate", "noticeable"]),
      confidence: z.number().min(0).max(1),
    })
  ),
  overall_notes: z.string(),
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;

const FALLBACK_RESULT: AnalysisResult = {
  valid_image: false,
  image_type: "unclear",
  concerns: [],
  overall_notes:
    "We couldn't process this image right now. Please try again with a clear, well-lit photo.",
};

export class AzureVisionRequestError extends Error {}

function extractOutputText(body: unknown): string | null {
  if (typeof body !== "object" || body === null) return null;
  const record = body as Record<string, unknown>;

  if (typeof record.output_text === "string") {
    return record.output_text;
  }

  if (Array.isArray(record.output)) {
    for (const item of record.output) {
      if (
        item &&
        typeof item === "object" &&
        (item as Record<string, unknown>).type === "message" &&
        Array.isArray((item as Record<string, unknown>).content)
      ) {
        for (const part of (item as Record<string, unknown>).content as unknown[]) {
          if (
            part &&
            typeof part === "object" &&
            (part as Record<string, unknown>).type === "output_text" &&
            typeof (part as Record<string, unknown>).text === "string"
          ) {
            return (part as Record<string, unknown>).text as string;
          }
        }
      }
    }
  }

  return null;
}

async function requestAnalysis(imageDataUrl: string): Promise<string | null> {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION;
  const deployment = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;

  if (!endpoint || !apiKey || !apiVersion || !deployment) {
    throw new AzureVisionRequestError("Azure OpenAI is not configured.");
  }

  const url = `${endpoint.replace(/\/$/, "")}/openai/responses?api-version=${apiVersion}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      model: deployment,
      input: [
        { role: "system", content: [{ type: "input_text", text: SYSTEM_PROMPT }] },
        {
          role: "user",
          content: [
            { type: "input_text", text: USER_PROMPT },
            { type: "input_image", image_url: imageDataUrl },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    console.error("Azure OpenAI request failed:", response.status, errorBody);
    throw new AzureVisionRequestError(
      `Azure OpenAI request failed with status ${response.status}`
    );
  }

  const body = await response.json();
  return extractOutputText(body);
}

export async function analyzeImage(
  imageBase64: string,
  contentType: string
): Promise<AnalysisResult> {
  const imageDataUrl = `data:${contentType};base64,${imageBase64}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await requestAnalysis(imageDataUrl);
    if (text) {
      try {
        const parsed = analysisResultSchema.safeParse(JSON.parse(text));
        if (parsed.success) {
          return parsed.data;
        }
        console.error("Analysis response failed schema validation:", parsed.error.flatten());
      } catch (error) {
        console.error("Analysis response was not valid JSON:", text, error);
      }
    }
  }

  return FALLBACK_RESULT;
}
