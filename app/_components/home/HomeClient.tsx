"use client";

import { BlurFade } from "@/components/ui/blur-fade";
import { FlickeringGrid } from "@/components/ui/flickering-grid";
import { Highlighter } from "@/components/ui/highlighter";
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text";
import { AnimationPauseGate } from "./AnimationPauseGate";
import { HomeNav } from "./HomeNav";
import { HeroMarquee } from "./HeroMarquee";
import { HeroInteractive } from "./HeroInteractive";
import { BeamSection } from "./BeamSection";
import { CoursesSection } from "./CoursesSection";
import type { CatalogCourse } from "@/lib/courseCatalog";
import { StatsBento, type HomeStats } from "./StatsBento";
import { PlaygroundShowcase } from "./PlaygroundShowcase";
import { PricingSection } from "./PricingSection";
import { Faq } from "./Faq";
import { HomeFooter } from "./HomeFooter";
import { PLAYGROUNDS } from "../playgrounds";
import styles from "./HomeClient.module.css";

// Every playground by name, from the registry the /playground page counts, so
// the list can't fall behind the languages the site actually runs.
const PLAYGROUND_NAMES = new Intl.ListFormat("en", {
  type: "conjunction",
}).format(PLAYGROUNDS.map((p) => p.label));

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: React.ReactNode;
}) {
  return (
    <div className={styles.sectionHeading}>
      <h2 className={styles.heading}>
        {title}
      </h2>
      <p className={styles.lead}>
        {subtitle}
      </p>
    </div>
  );
}

export function HomeClient({
  courses,
  stats,
}: {
  courses: CatalogCourse[];
  stats: HomeStats;
}) {
  // Brand blue (--ds-blue-500) underline under the gray subtitle text, in both
  // light and dark mode.
  const underlineColor = "#148CFF";
  return (
    /* Inter everywhere on the home page; the embedded challenge cards and MCQ
       bring their own type via their CSS modules and override this. */
    <div
      style={{ fontFamily: "var(--font-sans, Inter, system-ui, sans-serif)" }}
      className={`ds-home ${styles.page}`}
    >
      <HomeNav />

      {/* `overflow-x: clip` catches any horizontal overflow (e.g. decorative
            backgrounds) without breaking the sticky nav, which is a sibling. */}
      <main className={styles.main}>
        {/* ── Hero: marquee + interactive "try it" panel. ── */}
        <section className={styles.hero}>
          {/* The visible "heading" is the marquee; give screen readers a
                real h1. */}
          <h1 className={styles.srOnly}>
            Dataslope: learn Python, SQL, R, JavaScript, and more in your browser
          </h1>
          <AnimationPauseGate>
            <BlurFade delay={0.05}>
              <HeroMarquee />
            </BlurFade>
            {/* One-line "what is this" statement above the demo. */}
            <BlurFade delay={0.12}>
              <p className={styles.intro}>
                <AnimatedShinyText className={styles.introText}>
                  Learn programming and prepare for coding interviews. Access
                  every course and coding playground for free,{" "}
                  <Highlighter action="underline" color="#20C621" isView>
                    {/* Match the underline color, forced over the shimmer's
                          clipped gradient fill. */}
                    <span
                      style={{
                        color: "#20C621",
                        WebkitTextFillColor: "#20C621",
                      }}
                    >
                      without creating an account
                    </span>
                  </Highlighter>
                  .
                </AnimatedShinyText>
              </p>
            </BlurFade>
            <BlurFade delay={0.18}>
              <div className={styles.demo}>
                <HeroInteractive />
              </div>
            </BlurFade>
          </AnimationPauseGate>
        </section>

        {/* ── Animated beam ── */}
        <section className={styles.faqSection}>
          <SectionHeading
            title="Everything runs in your browser"
            subtitle={
              <>
                {PLAYGROUND_NAMES}.{" "}
                <Highlighter action="underline" color={underlineColor} isView>
                  Free
                </Highlighter>
                ,{" "}
                <Highlighter action="underline" color={underlineColor} isView>
                  no install
                </Highlighter>
                ,{" "}
                <Highlighter action="underline" color={underlineColor} isView>
                  optional sign-in
                </Highlighter>
                ,{" "}
                <Highlighter action="underline" color={underlineColor} isView>
                  no paywall
                </Highlighter>
                , all running in the browser.
              </>
            }
          />
          <div className={styles.faqInner}>
            {/* Magic UI Flickering Grid backdrop. */}
            <FlickeringGrid
              className={styles.faqGrid}
              squareSize={3}
              gridGap={6}
              color="#148CFF"
              maxOpacity={0.18}
              flickerChance={0.22}
            />
            <div className={styles.faqContent}>
              <BeamSection />
            </div>
          </div>
        </section>

        {/* ── Courses ── */}
        <section className={styles.section}>
          <CoursesSection courses={courses} />
        </section>

        {/* ── At-a-glance stats (bento grid) ── */}
        <section className={styles.section}>
          <AnimationPauseGate>
            <BlurFade inView>
              <StatsBento
                stats={stats}
                courseTitles={courses.map((c) => c.title)}
              />
            </BlurFade>
          </AnimationPauseGate>
        </section>

        {/* ── Embedded playground showcase ── */}
        <section className={styles.section}>
          <PlaygroundShowcase />
        </section>

        {/* ── Pricing ── */}
        <section className={styles.section}>
          <BlurFade inView>
            <PricingSection />
          </BlurFade>
        </section>

        {/* ── FAQ ── */}
        <section className={styles.section}>
          <Faq />
        </section>
      </main>

      <HomeFooter />
    </div>
  );
}
