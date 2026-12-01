"use client";

import { Fragment, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { motion as m, useInView, useReducedMotion, useSpring, type Variants } from "motion/react";
import { Github, Linkedin, Mail } from "lucide-react";
import { socialLinks } from '@/data/social-links';
import { useCurtainReady } from "../../../../components/layout/CurtainReady";
import Link from "next/link";
import { SiteSticker } from "../shared/site-sticker";
import { footerConfig } from "../../config/portfolio";
import { MOTION_EASE } from "../../lib/motion";

const FooterEarth = dynamic(
  () =>
    import("./footer-earth").then((mod) => mod.FooterEarth),
  { ssr: false },
);

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: MOTION_EASE },
  },
};
const earthVariants: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 1.1, ease: MOTION_EASE },
  },
};
const parallaxSpring = { stiffness: 100, damping: 22, mass: 0.8 };
const wordVariants: Variants = {
  hidden: { opacity: 0, y: 6, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.65, ease: MOTION_EASE },
  },
};

export function FooterScene({ children }: { children: ReactNode }) {
  const entranceReady = useCurtainReady();
  const reducedMotion = useReducedMotion();
  const earthStageRef = useRef<HTMLDivElement>(null);
  const earthMounted = useInView(earthStageRef, { once: true, margin: "400px" });
  const x = useSpring(0, parallaxSpring);
  const y = useSpring(0, parallaxSpring);
  const rotate = useSpring(0, parallaxSpring);

  const resetEarth = () => {
    x.set(0);
    y.set(0);
    rotate.set(0);
  };

  return (
    <footer
      data-footer-reveal=""
      className="relative w-full overflow-hidden border-t border-dashed border-(--frame-line) bg-background"
    >
      <noscript>
        <style>{`[data-footer-reveal] [data-reveal] { opacity: 1 !important; transform: none !important; filter: none !important; }`}</style>
      </noscript>
      <m.div
        className="relative z-10 mx-auto flex max-w-[var(--frame-max-w)] flex-col items-center px-6 pt-(--section-block-padding)"
        initial="hidden"
        whileInView={entranceReady ? "visible" : undefined}
        viewport={{ once: true, amount: 0.5, margin: "0px 0px -120px 0px" }}
        variants={{ visible: { transition: { staggerChildren: 0.16 } } }}
      >
        <figure className="max-w-sm text-center">
          <m.blockquote
            className="text-balance font-serif text-2xl italic leading-snug text-foreground"
            variants={{ visible: { transition: { staggerChildren: 0.075 } } }}
          >
            <p>
              <span className="sr-only">{footerConfig.quote}</span>
              <span aria-hidden="true">
                {footerConfig.quote.split(" ").map((word, index) => (
                  <Fragment key={`${word}-${index}`}>
                    {index > 0 && " "}
                    <m.span
                      data-reveal=""
                      className="inline-block"
                      variants={wordVariants}
                    >
                      {word}
                    </m.span>
                  </Fragment>
                ))}
              </span>
            </p>
          </m.blockquote>
          <m.figcaption
            data-reveal=""
            variants={itemVariants}
            className="mt-4 font-mono text-[10px] tracking-[0.12em] text-muted-foreground"
          >
            {footerConfig.attribution}
          </m.figcaption>
        </figure>

        <m.div
          data-reveal=""
          variants={itemVariants}
          className="mt-7 w-full max-w-[19rem]"
        >
          <nav aria-label="Footer links" className="flex justify-center gap-4 text-muted-foreground">
            <a className="inline-flex items-center gap-1" href={socialLinks.github}><Github size={14} /> GitHub</a>
            <a className="inline-flex items-center gap-1" href={socialLinks.linkedin}><Linkedin size={14} /> LinkedIn</a>
            <a className="inline-flex items-center gap-1" href={socialLinks.email}><Mail size={14} /> Email</a>
          </nav>
        </m.div>

        <m.div
          data-reveal=""
          variants={itemVariants}
          className="mt-5 flex flex-col items-center gap-1 sm:flex-row sm:gap-6"
        >
          <p className="text-center font-mono text-[11px] leading-relaxed tracking-[0.06em] text-muted-foreground">
            {footerConfig.credit}
            <SiteSticker
              name="coffee"
              size="1.6em"
              loading="lazy"
              className="ml-1.5 align-middle"
              aria-hidden="true"
            />
          </p>
        </m.div>

        <m.div
          data-reveal=""
          variants={itemVariants}
          className="mt-4"
        >
          <Link href="/projects" className="rounded-full bg-muted px-4 py-2 font-medium text-foreground">Explore my work ↗</Link>
        </m.div>
      </m.div>

      <m.div
        ref={earthStageRef}
        data-reveal=""
        variants={earthVariants}
        initial="hidden"
        whileInView={entranceReady ? "visible" : undefined}
        viewport={{ once: true, amount: 0.1, margin: "0px 0px -80px 0px" }}
        onPointerMove={(event) => {
          if (reducedMotion || event.pointerType === "touch") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
          const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
          x.set(horizontal * 16);
          y.set(vertical * 8);
          rotate.set(horizontal * 1.2);
        }}
        onPointerLeave={resetEarth}
        onPointerCancel={resetEarth}
        className="relative mt-2 h-48 select-none overflow-hidden sm:h-52"
      >
        <div className="relative left-1/2 h-full w-[calc(100%+24px)] min-w-180 -translate-x-1/2">
          <m.div
            className="h-full origin-bottom"
            style={{
              x: reducedMotion ? 0 : x,
              y: reducedMotion ? 0 : y,
              rotate: reducedMotion ? 0 : rotate,
            }}
          >
            {earthMounted ? <FooterEarth /> : null}
          </m.div>
        </div>

        <div className="absolute inset-x-4 top-1/2 z-10 flex -translate-y-1/2 justify-center">
          {children}
        </div>
      </m.div>
    </footer>
  );
}
