import { Container } from "@/components/ui/Container";

export function Footer() {
  return (
    <footer className="border-t border-black/5 bg-surface">
      <Container className="py-16">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-heading text-lg font-bold text-ink">
              Cosmetic <span className="text-pastel-pink-deep">AI</span> Center
            </p>
            <p className="mt-2 max-w-xs text-sm text-ink-light">
              AI-assisted skin & hair analysis, backed by our center&rsquo;s
              treatments and specialists.
            </p>
          </div>

          <nav className="flex gap-6 text-sm text-ink-light">
            <a href="#analysis" className="transition hover:text-ink">
              Start Analysis
            </a>
            <a href="mailto:hello@cosmeticaicenter.example" className="transition hover:text-ink">
              Contact
            </a>
          </nav>
        </div>

        <div className="mt-12 rounded-3xl bg-canvas p-6 text-xs leading-relaxed text-ink-light">
          <p className="font-semibold text-ink">Disclaimer</p>
          <p className="mt-2">
            Cosmetic AI Center&rsquo;s AI-assisted skin and hair analysis tool
            provides cosmetic observations and general suggestions only. It
            is not a medical device and does not provide medical diagnosis,
            treatment, or advice. Results are based on visible, surface-level
            characteristics in an uploaded photo and are intended for
            informational and cosmetic purposes only. They should never
            replace consultation with a licensed dermatologist, physician, or
            other qualified healthcare provider. Always seek the advice of a
            qualified professional with any questions you may have regarding
            a skin or scalp condition.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-ink-light sm:flex-row">
          <p>© {new Date().getFullYear()} Cosmetic AI Center. All rights reserved.</p>
          <p>Cosmetic observations only not a medical diagnosis.</p>
        </div>
      </Container>
    </footer>
  );
}
