import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, SCAN_BUCKET } from "@/lib/supabase";
import { getOrCreateSessionId } from "@/lib/session";
import { analyzeImage, AzureVisionRequestError } from "@/lib/azureVision";
import { mapConcernsToTreatments } from "@/lib/concernMapping";

const requestSchema = z.object({
  scanId: z.string().uuid(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsedBody = requestSchema.safeParse(body);

  if (!parsedBody.success) {
    return NextResponse.json({ error: "Missing or invalid scanId." }, { status: 400 });
  }

  const scan = await prisma.scan.findUnique({ where: { id: parsedBody.data.scanId } });

  if (!scan || scan.sessionId !== getOrCreateSessionId()) {
    return NextResponse.json({ error: "Scan not found." }, { status: 404 });
  }

  const { data: imageBlob, error: downloadError } = await getSupabaseAdmin()
    .storage.from(SCAN_BUCKET)
    .download(scan.imagePath);

  if (downloadError || !imageBlob) {
    return NextResponse.json(
      { error: "Could not load the uploaded image." },
      { status: 500 }
    );
  }

  const base64 = Buffer.from(await imageBlob.arrayBuffer()).toString("base64");
  const contentType = imageBlob.type || "image/jpeg";

  let result;
  try {
    result = await analyzeImage(base64, contentType);
  } catch (error) {
    if (error instanceof AzureVisionRequestError) {
      return NextResponse.json(
        { error: "Analysis service is temporarily unavailable. Please try again shortly." },
        { status: 502 }
      );
    }
    throw error;
  }

  await prisma.scan.update({
    where: { id: scan.id },
    data: {
      imageType: result.image_type,
      resultJson: result,
    },
  });

  const { concerns, recommendedTreatments } = await mapConcernsToTreatments(result);

  return NextResponse.json(
    {
      valid_image: result.valid_image,
      image_type: result.image_type,
      overall_notes: result.overall_notes,
      concerns,
      recommendedTreatments,
    },
    { status: 200 }
  );
}
