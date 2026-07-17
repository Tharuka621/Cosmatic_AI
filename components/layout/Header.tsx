import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-black/5 bg-[#fffaf5]/80 backdrop-blur-md">
      <Container className="flex items-center justify-between py-4">
        <a href="#hero" className="font-heading text-lg font-bold text-ink">
          Cosmetic <span className="text-pastel-pink-deep">AI</span> Center
        </a>

        <Button href="#analysis" className="px-6 py-2.5 text-sm">
          Start Analysis
        </Button>
      </Container>
    </header>
  );
}
