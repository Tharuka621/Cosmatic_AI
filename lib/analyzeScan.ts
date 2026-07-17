export type AnalyzeConcern = {
  key: string;
  displayName: string;
  category: string;
  region: string;
  severity: "mild" | "moderate" | "noticeable";
  confidence: number;
};

export type AnalyzeTreatment = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  priceRange: string | null;
  imageUrl: string | null;
};

export type AnalyzeResponse = {
  valid_image: boolean;
  image_type: "face" | "scalp" | "unclear";
  overall_notes: string;
  concerns: AnalyzeConcern[];
  recommendedTreatments: AnalyzeTreatment[];
};

export async function analyzeScan(scanId: string): Promise<AnalyzeResponse> {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scanId }),
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "Failed to analyze image.");
  }

  return response.json();
}
