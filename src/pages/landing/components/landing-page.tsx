import { AtsBand } from "#/pages/landing/components/ats-band";
import { ClosingPanel } from "#/pages/landing/components/closing-panel";
import { EditorShowcase } from "#/pages/landing/components/editor-showcase";
import { Faq } from "#/pages/landing/components/faq";
import { Hero } from "#/pages/landing/components/hero";
import { HowItWorks } from "#/pages/landing/components/how-it-works";
import { LandingFooter } from "#/pages/landing/components/landing-footer";
import { LandingHeader } from "#/pages/landing/components/landing-header";
import { MakeItYours } from "#/pages/landing/components/make-it-yours";
import { WhyCards } from "#/pages/landing/components/why-cards";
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
