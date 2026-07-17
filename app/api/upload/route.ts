import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, SCAN_BUCKET } from "@/lib/supabase";
import { getOrCreateSessionId } from "@/lib/session";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB hard cap; client-side compression targets <1MB

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  const consent = formData.get("consent");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file." }, { status: 400 });
  }

  if (consent !== "true") {
    return NextResponse.json(
      { error: "Consent is required before analysis." },
      { status: 400 }
    );
  }

  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image." }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "Image is too large." }, { status: 400 });
  }

  const sessionId = getOrCreateSessionId();
  const storagePath = `scans/${sessionId}/${Date.now()}.jpg`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error: uploadError } = await getSupabaseAdmin()
    .storage.from(SCAN_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }

  const scan = await prisma.scan.create({
    data: {
      sessionId,
      imagePath: storagePath,
      consentGivenAt: new Date(),
    },
  });

  return NextResponse.json(
    { scanId: scan.id, imagePath: storagePath },
    { status: 201 }
  );
}
