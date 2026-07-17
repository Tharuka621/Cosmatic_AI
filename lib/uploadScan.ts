export type UploadScanResult = {
  scanId: string;
  imagePath: string;
};

export async function uploadScan(file: File, consent: boolean): Promise<UploadScanResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("consent", String(consent));

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "Failed to upload image.");
  }

  return response.json();
}
