"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Solution } from "@/lib/mock-data";
import { fallbackSolutions } from "@/lib/fallback-solutions";
import { ArrowUpRight } from "@/components/site-elements";
import styles from "@/components/home-sky.module.css";

// Existing project photography, used only as illustrative application imagery.
// CloudBase images always take precedence when cloud data is available.
const scenePhotos: Record<string, string> = {
  agriculture: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85",
  "forest-fire": "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1400&q=85",
  energy: "/images/scene-energy.svg",
  mapping: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1400&q=85",
  logistics: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=85",
  cinema: "https://images.pexels.com/photos/19404776/pexels-photo-19404776.jpeg?auto=compress&cs=tinysrgb&w=1200",
};

const routes = [
  "M140 360L210 150Q215 135 230 143L300 173Q315 180 308 198L245 388Q240 402 255 408L325 430Q340 435 345 420L415 223Q420 208 435 215L500 240Q515 248 508 263L450 446",
  "M120 365C190 150 315 145 370 245S505 440 610 210",
  "M105 380L230 330L365 250L490 180L630 105",
  "M135 340L235 125L510 225L420 450ZM235 125L420 450M135 340L510 225",
  "M120 375C220 360 220 180 360 225S500 185 620 130",
  "M140 360C110 110 520 90 570 245S350 450 285 325",
];

const routeIndexes: Record<string, number> = {
  agriculture: 0, "forest-fire": 1, rescue: 1, energy: 2,
  mapping: 3, logistics: 4, cinema: 5,
};

function SceneImage({ src, fallback, name }: { src: string; fallback: string; name: string }) {
  const [failed, setFailed] = useState(false);
  return <Image src={failed || !src ? fallback : src} alt={`${name}应用场景示意`} fill sizes="(max-width: 760px) 100vw, 66vw" onError={() => setFailed(true)} />;
}

export function BusinessExplorer({ solutions, useFallback, motionEnabled }: { solutions: Solution[]; useFallback: boolean; motionEnabled: boolean }) {
  const items = useFallback || !solutions.length ? fallbackSolutions : solutions;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const index = Math.max(0, items.findIndex(item => item.id === selectedId));
  const selected = items[index];
  const route = routes[routeIndexes[selected.id] ?? 5];
  const count = String(items.length).padStart(2, "0");
  const fallback = fallbackSolutions.find(item => item.id === selected.id)?.image || "/images/scene-mapping.svg";
  const image = useFallback ? scenePhotos[selected.id] || selected.image : selected.image;

  function selectWithKeyboard(event: React.KeyboardEvent<HTMLButtonElement>, i: number) {
    let next: number;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (i + 1) % items.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (i - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault();
    setSelectedId(items[next].id);
    document.getElementById(`business-choice-${next}`)?.focus({ preventScroll: true });
  }

  return (
    <section id="business" className={`${styles.section} ${styles.business}`} aria-labelledby="business-heading">
      <div className={styles.sectionHeading}>
        <div><span className={styles.kicker}>02 / EVERY FLIGHT, A PURPOSE</span><h2 id="business-heading">每一次起飞，<br />都有<span>新的可能。</span></h2></div>
        <p>从田野到城市，从记录到守护。<br />选择一个场景，换个视角看世界。</p>
      </div>
      <div className={styles.businessLayout}>
        <div className={styles.businessSidebar}>
          <div className={styles.businessChoices} role="group" aria-label="选择业务场景">
            {items.map((item, i) => (
              <button type="button" key={item.id} id={`business-choice-${i}`} className={`${styles.businessChoice} ${i === index ? styles.businessChoiceActive : ""}`} aria-pressed={i === index} aria-controls="business-panel" onClick={() => setSelectedId(item.id)} onKeyDown={event => selectWithKeyboard(event, i)}>
                <span className={styles.businessNumber}>{String(i + 1).padStart(2, "0")}</span><span>{item.name}</span><ArrowUpRight />
                {i === index && <motion.span className={styles.choiceIndicator} layoutId="business-indicator" transition={{ duration: motionEnabled ? .35 : 0 }} />}
              </button>
            ))}
          </div>
          <Link className={styles.quietLink} href="/solutions">探索全部行业方案 <ArrowUpRight /></Link>
        </div>
        <div id="business-panel" className={styles.businessPanel} role="region" aria-labelledby={`business-choice-${index}`}>
          <div className={styles.sceneFrame}>
            <AnimatePresence initial={false}>
              <motion.div key={`${selected.id}-${image}`} className={styles.sceneImage} initial={{ opacity: 0, scale: motionEnabled ? 1.035 : 1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: motionEnabled ? .55 : 0 }}>
                <SceneImage src={image} fallback={fallback} name={selected.name} />
              </motion.div>
            </AnimatePresence>
            <div className={styles.sceneShade} />
            <span className={styles.sceneBadge}><span /> APPLICATION EXPLORER</span>
            <svg key={selected.id} className={styles.sceneRoute} viewBox="0 0 750 520" fill="none" aria-hidden="true">
              <path d={route} stroke="white" strokeWidth="1.5" opacity=".25" />
              <motion.path d={route} stroke="#c9f1ff" strokeWidth="2" strokeLinecap="round" initial={{ pathLength: motionEnabled ? 0 : 1 }} animate={{ pathLength: 1 }} transition={{ duration: motionEnabled ? 1.5 : 0, ease: "easeInOut" }} />
            </svg>
            <div className={styles.sceneCaption}><span>{selected.english}</span><span>{String(index + 1).padStart(2, "0")} <i>/ {count}</i></span></div>
            <span className={styles.sceneDisclaimer}>场景与航线示意 · 非实时作业数据</span>
          </div>
          <div className={styles.sceneDescription}>
            <div aria-live="polite" aria-atomic="true"><h3>{selected.name}</h3><p>{selected.intro}</p></div>
            <Link href={`/solutions#${encodeURIComponent(selected.id)}`} className={styles.circleLink} aria-label={`了解${selected.name}方案`}><ArrowUpRight /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}