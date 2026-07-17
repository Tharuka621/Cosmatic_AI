import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SparklesIcon } from "@/components/ui/icons";

export function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden bg-gradient-primary">
      <Container className="grid gap-12 py-20 md:grid-cols-2 md:items-center md:py-28">
        <div>
          <p className="font-rounded text-sm font-semibold uppercase tracking-widest text-ink-light">
            AI-Powered Skin & Hair Analysis
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight text-ink sm:text-5xl">
            One Photo Away From Knowing{" "}
            <span className="text-[#ffa14d]">Your Skin & Hair Better</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-ink-light">
            Upload a quick photo and our AI highlights visible skin & hair
            concerns instantly matched to real treatments from our center.
          </p>
          <div className="mt-8">
            <Button href="#analysis">Start Your Free Analysis</Button>
          </div>
        </div>

        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm">
          <div className="absolute -left-6 top-4 h-40 w-40 animate-blob rounded-full bg-[#ff9ec5]/40 blur-3xl" />
          <div className="absolute right-0 top-0 h-36 w-36 animate-blob rounded-full bg-[#ffe066]/40 blur-3xl [animation-delay:2s]" />
          <div className="absolute bottom-4 left-8 h-44 w-44 animate-blob rounded-full bg-[#9ae6b4]/40 blur-3xl [animation-delay:4s]" />

          <div className="absolute inset-0 animate-float overflow-hidden rounded-3xl shadow-soft-lg">
            <Image
              src="/images/floral-art.jpg"
              alt="Floral illustration of a woman, representing skin & hair beauty"
              fill
              priority
              className="object-cover"
            />
          </div>

          <SparklesIcon className="absolute left-2 top-6 h-6 w-6 animate-twinkle text-white drop-shadow-md" />
          <SparklesIcon className="absolute right-4 top-1/3 h-5 w-5 animate-twinkle text-white drop-shadow-md [animation-delay:1s]" />
          <SparklesIcon className="absolute bottom-8 right-8 h-7 w-7 animate-twinkle text-white drop-shadow-md [animation-delay:1.6s]" />
        </div>
      </Container>
    </section>
  );
}
