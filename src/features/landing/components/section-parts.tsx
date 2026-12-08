import { cn } from "cn";
import { useReducedMotion } from "motion/react";
import * as motion from "motion/react-m";
import type { ComponentProps, ReactNode } from "react";

import {
  REVEAL_DURATION_S,
  REVEAL_EASE,
  REVEAL_OFFSET_PX,
} from "#/features/landing/constants";

const REVEAL_AMOUNT = 0.15;

export function Reveal({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: REVEAL_OFFSET_PX }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: REVEAL_AMOUNT }}
      transition={{ duration: REVEAL_DURATION_S, ease: REVEAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold text-primary">{children}</p>;
}

export function SectionTitle({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <h2
      className={cn(
        "mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl",
        className,
      )}
    >
      {children}
    </h2>
  );
}

export function Lead({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("text-lg text-pretty text-muted-foreground", className)}
      {...props}
    />
  );
}

export function FeatureCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border bg-card transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className,
      )}
      {...props}
    />
  );
}

export function Illustration({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      inert
      aria-hidden
      className={cn("border-b bg-muted/40", className)}
      {...props}
    />
  );
}

export function CardText({
  title,
  number,
  children,
}: {
  title: string;
  number?: number;
  children: ReactNode;
}) {
  return (
    <div className="p-6">
      <h3 className="flex items-center gap-3 text-lg font-semibold">
        {number === undefined ? null : (
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">
            {number}
          </span>
        )}
        {title}
      </h3>
      <p className="mt-2 text-pretty text-muted-foreground">{children}</p>
    </div>
  );
}

export function TextLink({
  text,
  phrase,
  href,
}: {
  text: string;
  phrase: string;
  href: string;
}) {
  const [before, ...rest] = text.split(phrase);
  if (rest.length === 0) {
    return text;
  }
  return (
    <>
      {before}
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
      >
        {phrase}
      </a>
      {rest.join(phrase)}
    </>
  );
}
