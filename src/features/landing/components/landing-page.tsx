import { AtsBand } from "#/features/landing/components/ats-band";
import { ClosingPanel } from "#/features/landing/components/closing-panel";
import { EditorShowcase } from "#/features/landing/components/editor-showcase";
import { Faq } from "#/features/landing/components/faq";
import { Hero } from "#/features/landing/components/hero";
import { HowItWorks } from "#/features/landing/components/how-it-works";
import { LandingFooter } from "#/features/landing/components/landing-footer";
import { LandingHeader } from "#/features/landing/components/landing-header";
import { MakeItYours } from "#/features/landing/components/make-it-yours";
import { WhyCards } from "#/features/landing/components/why-cards";
import { MotionProvider } from "#/shared/components/motion-provider";
import { TooltipProvider } from "#/shared/components/ui/tooltip";

export function LandingPage() {
  return (
    <MotionProvider>
      <TooltipProvider>
        <LandingHeader />
        <main>
          <Hero />
          <EditorShowcase />
          <WhyCards />
          <AtsBand />
          <HowItWorks />
          <MakeItYours />
          <Faq />
          <ClosingPanel />
        </main>
        <LandingFooter />
      </TooltipProvider>
    </MotionProvider>
  );
}
