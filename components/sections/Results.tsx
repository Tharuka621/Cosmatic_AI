import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tag } from "@/components/ui/Tag";
import { pastelSolid, type PastelColor } from "@/components/ui/pastel";
import { AlertIcon, SparklesIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { AnalyzeConcern, AnalyzeResponse } from "@/lib/analyzeScan";

const CATEGORY_ORDER = ["skin", "hair"];
const CATEGORY_COLOR: Record<string, PastelColor> = {
  skin: "pink",
  hair: "green",
};
const CATEGORY_LABEL: Record<string, string> = {
  skin: "Skin",
  hair: "Hair",
};

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function groupByCategory(concerns: AnalyzeConcern[]) {
  const groups: Record<string, AnalyzeConcern[]> = {};
  for (const concern of concerns) {
    groups[concern.category] = [...(groups[concern.category] ?? []), concern];
  }
  return groups;
}

export function Results({ result }: { result: AnalyzeResponse | null }) {
  const groupedConcerns = result ? groupByCategory(result.concerns) : {};
  const categories = Object.keys(groupedConcerns).sort(
    (a, b) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b)
  );

  return (
    <section id="results" className="bg-surface py-24">
      <Container>
        <div className="mx-auto mb-10 flex max-w-2xl items-start gap-2 rounded-2xl bg-canvas p-4 text-xs text-ink-light">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          These are cosmetic observations and general suggestions only not
          a medical diagnosis. Always consult a qualified professional for
          any skin or scalp concerns.
        </div>

        <SectionHeading
          eyebrow="Your Results"
          title={result ? "Here's what we found" : "Your results will appear here"}
          subtitle={
            result?.overall_notes ??
            "Upload a photo above and click “Analyze My Photo” to see your personalized results."
          }
        />

        {!result && (
          <div className="glass-card mx-auto mt-16 max-w-md p-8 text-center">
            <SparklesIcon className="mx-auto h-8 w-8 text-ink-light" />
            <p className="mt-3 text-sm text-ink-light">
              No analysis yet — your detected concerns and recommended
              treatments will show up here once you upload a photo.
            </p>
          </div>
        )}

        {result && !result.valid_image && (
          <div className="glass-card mx-auto mt-16 max-w-md p-8 text-center">
            <AlertIcon className="mx-auto h-8 w-8 text-ink-light" />
            <p className="mt-3 text-xs text-ink-light">
              Try again with a clear, well-lit photo showing your face or scalp.
            </p>
          </div>
        )}

        {result && result.valid_image && (
          <>
            {categories.length === 0 ? (
              <div className="glass-card mx-auto mt-16 max-w-md p-8 text-center">
                <SparklesIcon className="mx-auto h-8 w-8 text-pastel-green-deep" />
                <p className="mt-3 text-sm text-ink-light">
                  No notable concerns detected — nice work! Book a
                  consultation any time for a professional in-person look.
                </p>
              </div>
            ) : (
              <div className="mt-16 grid gap-6 md:grid-cols-2">
                {categories.map((category) => (
                  <div key={category} className="glass-card p-8">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-ink">
                        {CATEGORY_LABEL[category] ?? capitalize(category)}
                      </h3>
                      <Tag color={CATEGORY_COLOR[category] ?? "yellow"}>
                        {CATEGORY_LABEL[category] ?? capitalize(category)}
                      </Tag>
                    </div>
                    <div className="mt-6 space-y-4">
                      {groupedConcerns[category].map((concern, index) => (
                        <div
                          key={`${concern.key}-${index}`}
                          className="flex items-center justify-between rounded-2xl bg-canvas p-4"
                        >
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              {concern.displayName}
                            </p>
                            <p className="text-xs text-ink-light">{capitalize(concern.region)}</p>
                          </div>
                          <span
                            className={cn(
                              "rounded-full px-3 py-1 text-xs font-semibold text-ink",
                              pastelSolid[CATEGORY_COLOR[category] ?? "yellow"]
                            )}
                          >
                            {capitalize(concern.severity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {result.recommendedTreatments.length > 0 && (
              <div className="mt-12">
                <h3 className="text-center text-lg font-bold text-ink">Recommended For You</h3>
                <div className="mt-6 grid gap-6 sm:grid-cols-3">
                  {result.recommendedTreatments.map((treatment) => (
                    <div
                      key={treatment.id}
                      className="rounded-3xl border border-black/5 bg-canvas p-6 text-center shadow-soft"
                    >
                      <div
                        className={cn(
                          "mx-auto flex h-14 w-14 items-center justify-center rounded-2xl",
                          pastelSolid[CATEGORY_COLOR[treatment.category] ?? "yellow"]
                        )}
                      >
                        <SparklesIcon className="h-6 w-6 text-ink" />
                      </div>
                      <p className="mt-4 text-sm font-semibold text-ink">{treatment.name}</p>
                      {treatment.priceRange && (
                        <p className="mt-1 text-xs text-ink-light">{treatment.priceRange}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <div className="mt-12 text-center">
          <Button href="mailto:hello@cosmeticaicenter.example">Book a Consultation</Button>
        </div>
      </Container>
    </section>
  );
}
