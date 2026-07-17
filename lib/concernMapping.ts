import "server-only";
import { prisma } from "@/lib/prisma";
import type { AnalysisResult } from "@/lib/azureVision";

const TOP_TREATMENTS_PER_CONCERN = 3;

export type MappedConcern = {
  key: string;
  displayName: string;
  category: string;
  region: string;
  severity: "mild" | "moderate" | "noticeable";
  confidence: number;
};

export type RecommendedTreatment = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  priceRange: string | null;
  imageUrl: string | null;
};

function humanize(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export async function mapConcernsToTreatments(analysis: AnalysisResult) {
  const concernKeys = analysis.concerns.map((concern) => concern.type);

  const concernRecords = concernKeys.length
    ? await prisma.concern.findMany({
        where: { key: { in: concernKeys } },
        include: {
          mappings: {
            orderBy: { priority: "asc" },
            take: TOP_TREATMENTS_PER_CONCERN,
            include: { treatment: true },
          },
        },
      })
    : [];

  const concernByKey = new Map(concernRecords.map((record) => [record.key, record]));

  const mappedConcerns: MappedConcern[] = [];
  const treatmentsById = new Map<string, RecommendedTreatment>();

  for (const concern of analysis.concerns) {
    const record = concernByKey.get(concern.type);

    mappedConcerns.push({
      key: concern.type,
      displayName: record?.displayName ?? humanize(concern.type),
      category: record?.category ?? (analysis.image_type === "scalp" ? "hair" : "skin"),
      region: concern.region,
      severity: concern.severity,
      confidence: concern.confidence,
    });

    for (const mapping of record?.mappings ?? []) {
      treatmentsById.set(mapping.treatment.id, {
        id: mapping.treatment.id,
        name: mapping.treatment.name,
        description: mapping.treatment.description,
        category: mapping.treatment.category,
        priceRange: mapping.treatment.priceRange,
        imageUrl: mapping.treatment.imageUrl,
      });
    }
  }

  return {
    concerns: mappedConcerns,
    recommendedTreatments: Array.from(treatmentsById.values()),
  };
}
