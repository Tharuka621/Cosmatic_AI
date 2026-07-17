"use client";

import { useState } from "react";
import { UploadWidget } from "@/components/sections/UploadWidget";
import { Results } from "@/components/sections/Results";
import type { AnalyzeResponse } from "@/lib/analyzeScan";

export function AnalysisExperience() {
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  return (
    <>
      <UploadWidget onAnalyzed={setResult} />
      <Results result={result} />
    </>
  );
}
