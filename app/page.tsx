import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { HowItWorksCard } from "@/components/sections/HowItWorksCard";
import { AnalysisExperience } from "@/components/sections/AnalysisExperience";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <HowItWorksCard />
        <AnalysisExperience />
      </main>
      <Footer />
    </>
  );
}
