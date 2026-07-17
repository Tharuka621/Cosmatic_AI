import { Container } from "@/components/ui/Container";
import { CameraIcon, ClipboardCheckIcon, SparklesIcon } from "@/components/ui/icons";

const steps = [
  { label: "Upload", Icon: CameraIcon },
  { label: "AI Analysis", Icon: SparklesIcon },
  { label: "Get Recommendations", Icon: ClipboardCheckIcon },
];

export function HowItWorksCard() {
  return (
    <Container className="py-10">
      <div className="glass-card mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-8 gap-y-4 px-6 py-5">
        {steps.map((step, index) => (
          <div key={step.label} className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pastel-yellow">
              <step.Icon className="h-4 w-4 text-ink" />
            </div>
            <span className="text-sm font-semibold text-ink">{step.label}</span>
            {index < steps.length - 1 && (
              <span className="hidden text-ink-light sm:inline">→</span>
            )}
          </div>
        ))}
      </div>
    </Container>
  );
}
