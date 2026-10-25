"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import type { HeroSceneStatus } from "./hero-scene/HeroScene";
import styles from "./Hero.module.css";

// The renderer is client-only and loads after the stage is visible.
const HeroScene = dynamic(
  () => import("./hero-scene/HeroScene").then((mod) => mod.HeroScene),
  { ssr: false },
);

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function Hero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState<HeroSceneStatus>("poster");
  // The server and reduced-motion users both receive the static poster.
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setArmed(true);
      observer.disconnect();
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const onStatus = useCallback((next: HeroSceneStatus) => setStatus(next), []);

  const failed = status === "failed";
  const live = armed && !reducedMotion && !failed;
  const ready = live && status === "ready";

  return (
    <section
      className={styles.hero}
      aria-labelledby="hero-heading"
      data-cinematic-hero
    >
      <div className={`${styles.content} container`}>
        <div className={styles.statement}>
          <span className={styles.overline}>
            SOFTWARE · AI WORKFLOWS · SPATIAL 3D
          </span>
          <h1 id="hero-heading" className={styles.headline}>
            <span className={styles.line}>Ambitious ideas.</span>{" "}
            <span className={styles.line}>Connected engineering.</span>{" "}
            <span className={styles.line}>Working products.</span>
          </h1>
        </div>

        <div className={styles.middleRow}>
          <p className={styles.introduction}>
            We help founders and CTOs build software, AI workflows, and
            interactive spatial experiences.
          </p>
          <div className={styles.actions}>
            <Link href="/project" className={styles.primary}>
              Start a project <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link href="#work" className={styles.secondary}>
              Explore our work <ArrowDown size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div
          ref={stageRef}
          className={styles.stage}
          data-hero-motion
          data-state={live ? status : failed ? "failed" : "poster"}
        >
          <picture
            className={`${styles.poster} ${ready ? styles.posterHidden : ""}`}
            data-hero-poster
          >
            <source
              media="(max-width: 680px)"
              srcSet="/art/anvaya-connectors-mobile.webp"
              width={720}
              height={900}
            />
            <img
              src="/art/anvaya-connectors-desktop.webp"
              width={1600}
              height={1000}
              alt=""
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          {live && (
            <HeroScene
              className={`${styles.canvas} ${ready ? styles.canvasReady : ""}`}
              paused={paused}
              onStatus={onStatus}
            />
          )}
          {ready && (
            <button
              type="button"
              className={styles.motionControl}
              onClick={() => setPaused((value) => !value)}
              data-hero-motion-control
            >
              {paused ? (
                <Play size={12} aria-hidden="true" />
              ) : (
                <Pause size={12} aria-hidden="true" />
              )}
              <span>{paused ? "Resume motion" : "Pause motion"}</span>
            </button>
          )}
        </div>

        <div className={styles.bottomRow}>
          <Link href="#pricing" className={styles.bottomLink}>
            14-day delivery sprints{" "}
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <span className={styles.provenance}>
            BENGALURU, INDIA · WORKING GLOBALLY
          </span>
          <Link href="#work" className={styles.scrollLink}>
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
