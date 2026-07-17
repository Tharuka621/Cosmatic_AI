"use client";

import { useEffect, useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/utils";
import { uploadScan } from "@/lib/uploadScan";
import { analyzeScan, type AnalyzeResponse } from "@/lib/analyzeScan";
import {
  AlertIcon,
  CameraIcon,
  CheckCircleIcon,
  RetakeIcon,
  SpinnerIcon,
  UploadIcon,
} from "@/components/ui/icons";

const MAX_SOURCE_FILE_SIZE = 20 * 1024 * 1024; // 20MB, before client-side compression

type Status = "idle" | "compressing" | "uploading" | "analyzing" | "success" | "error";

function formatFileSize(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)}MB`;
}

export function UploadWidget({
  onAnalyzed,
}: {
  onAnalyzed: (result: AnalyzeResponse | null) => void;
}) {
  const [consented, setConsented] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scanId, setScanId] = useState<string | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  useEffect(() => {
    return () => {
      cameraStream?.getTracks().forEach((track) => track.stop());
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleFile(file: File) {
    setErrorMessage(null);

    if (!file.type.startsWith("image/")) {
      setStatus("error");
      setErrorMessage("Please choose an image file.");
      return;
    }

    if (file.size > MAX_SOURCE_FILE_SIZE) {
      setStatus("error");
      setErrorMessage("That image is too large. Please choose a smaller photo.");
      return;
    }

    setStatus("compressing");
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      });

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      setSelectedFile(compressed);
      setPreviewUrl(URL.createObjectURL(compressed));
      setStatus("idle");
    } catch {
      setStatus("error");
      setErrorMessage("Couldn't process that image. Please try another.");
    }
  }

  function retake() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setScanId(null);
    setErrorMessage(null);
    setStatus("idle");
    onAnalyzed(null);
  }

  async function openCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      setCameraStream(stream);
    } catch {
      cameraFallbackInputRef.current?.click();
    }
  }

  function closeCamera() {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        closeCamera();
        await handleFile(new File([blob], `capture-${Date.now()}.jpg`, { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.92
    );
  }

  async function handleAnalyze() {
    if (!selectedFile) return;
    setErrorMessage(null);
    onAnalyzed(null);

    try {
      setStatus("uploading");
      const uploaded = await uploadScan(selectedFile, consented);
      setScanId(uploaded.scanId);

      setStatus("analyzing");
      const result = await analyzeScan(uploaded.scanId);
      onAnalyzed(result);
      setStatus("success");

      document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong. Please try again."
      );
    }
  }

  const controlsDisabled = !consented || cameraStream !== null;
  const isBusy = status === "uploading" || status === "analyzing" || status === "compressing";
  const canAnalyze = consented && selectedFile && !isBusy;

  return (
    <section id="analysis" className="py-24">
      <Container>
        <SectionHeading
          eyebrow="Free Skin & Hair Analysis"
          title="Upload a photo to get started"
          subtitle="Take a photo with your camera or upload one from your gallery — our AI will review it and suggest treatments from our center."
        />

        <div className="mt-16 grid gap-8 lg:grid-cols-5">
          <div className="glass-card space-y-6 p-8 lg:col-span-3">
            <label className="flex items-start gap-3 text-sm text-ink-light">
              <input
                type="checkbox"
                checked={consented}
                onChange={(event) => setConsented(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-black/20 accent-pastel-orange-deep"
              />
              <span>
                I understand this tool provides cosmetic observations and
                suggestions only, and is not a medical diagnosis. My photo
                will be analyzed by AI and I consent to this analysis.
              </span>
            </label>

            {cameraStream ? (
              <div className="overflow-hidden rounded-2xl bg-black/5">
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="flex justify-center gap-3 p-4">
                  <Button type="button" onClick={capturePhoto} className="px-6 py-2.5 text-sm">
                    Capture
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={closeCamera}
                    className="px-6 py-2.5 text-sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  "rounded-2xl border-2 border-dashed border-black/15 p-8 text-center transition",
                  !consented && "pointer-events-none opacity-40"
                )}
              >
                {status === "compressing" ? (
                  <>
                    <SpinnerIcon className="mx-auto h-8 w-8 animate-spin text-ink-light" />
                    <p className="mt-3 text-sm text-ink-light">Compressing photo...</p>
                  </>
                ) : (
                  <>
                    <UploadIcon className="mx-auto h-8 w-8 text-ink-light" />
                    <p className="mt-3 text-sm text-ink-light">
                      Drag & drop a photo here, or choose an option below
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={controlsDisabled}
                        onClick={openCamera}
                        className="px-6 py-2.5 text-sm"
                      >
                        <CameraIcon className="mr-2 h-4 w-4" />
                        Take a Photo
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={controlsDisabled}
                        onClick={() => galleryInputRef.current?.click()}
                        className="px-6 py-2.5 text-sm"
                      >
                        <UploadIcon className="mr-2 h-4 w-4" />
                        Upload from Gallery
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void handleFile(file);
              }}
            />
            <input
              ref={cameraFallbackInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void handleFile(file);
              }}
            />

            {status === "error" && errorMessage && (
              <p className="flex items-start gap-2 text-xs text-ink-light">
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                {errorMessage}
              </p>
            )}

            <Button
              type="button"
              disabled={!canAnalyze}
              onClick={handleAnalyze}
              className="w-full"
            >
              {status === "uploading"
                ? "Uploading..."
                : status === "analyzing"
                  ? "Analyzing..."
                  : "Analyze My Photo"}
            </Button>

            <p className="flex items-start gap-2 text-xs text-ink-light">
              <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              Cosmetic observations only — not a medical diagnosis.
            </p>
          </div>

          <div className="mx-auto w-full max-w-sm lg:col-span-2">
            <div className="glass-card p-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-light">
                  Scan Preview
                </span>
                <Tag color="pink">Skin</Tag>
              </div>

              {previewUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Selected scan preview"
                    className="mt-4 h-40 w-full rounded-2xl object-cover"
                  />
                  <p className="mt-3 text-xs text-ink-light">
                    {selectedFile && formatFileSize(selectedFile.size)}
                  </p>

                  {status === "success" ? (
                    <div className="mt-4 rounded-2xl bg-pastel-green p-3 text-sm text-ink">
                      <div className="flex items-center gap-2">
                        <CheckCircleIcon className="h-5 w-5 shrink-0" />
                        Analysis complete! See your results below.
                      </div>
                      {scanId && (
                        <p className="mt-1 text-xs text-ink-light">Scan ID: {scanId}</p>
                      )}
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={retake}
                      disabled={isBusy}
                      className="mt-4 w-full text-sm"
                    >
                      <RetakeIcon className="mr-2 h-4 w-4" />
                      Retake
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <div className="mt-4 flex h-40 items-center justify-center rounded-2xl bg-gradient-primary">
                    <CameraIcon className="h-10 w-10 text-ink-light" />
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="h-2 w-3/4 rounded-full bg-pastel-pink" />
                    <div className="h-2 w-1/2 rounded-full bg-pastel-yellow" />
                    <div className="h-2 w-2/3 rounded-full bg-pastel-green" />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
