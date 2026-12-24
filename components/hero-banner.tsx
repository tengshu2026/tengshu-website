"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { useCloudData } from "@/components/cloud-data-provider";
import { ArrowRight, ArrowUpRight } from "@/components/site-elements";
import styles from "@/components/home-sky.module.css";

export function HeroBanner({ motionEnabled, onToggleMotion, systemReducedMotion }: {
  motionEnabled: boolean;
  onToggleMotion: () => void;
  systemReducedMotion: boolean;
}) {
  const { siteInfo } = useCloudData();
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref);
  const [imageFailed, setImageFailed] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, -65]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const slogan = siteInfo?.home_slogan?.trim() || "向天空，\n看见新可能。";

  return (
    <section className={styles.hero} ref={ref} aria-labelledby="sky-heading" data-playing={motionEnabled && visible}>
      <div className={styles.heroWash} aria-hidden="true" />
      <div className={styles.heroCloud} aria-hidden="true" />
      <div className={styles.heroWatermark} aria-hidden="true">AIR.</div>
      <motion.div className={styles.heroVisual} style={{ y: motionEnabled ? imageY : 0 }}>
        <div className={styles.heroPhoto}>
          <Image
            src={imageFailed ? "/images/hero-drone.svg" : "https://images.pexels.com/photos/1757697/pexels-photo-1757697.jpeg?auto=compress&cs=tinysrgb&w=1800"}
            alt={imageFailed ? "无人机飞行概念示意" : "无人机在明亮天空中飞行的实景照片"}
            fill sizes="(max-width: 760px) 100vw, 65vw" preload
            onError={() => setImageFailed(true)}
          />
        </div>
      </motion.div>
      <svg className={styles.heroFlightLine} viewBox="0 0 1000 700" fill="none" aria-hidden="true">
        <path className={styles.flightLineBase} d="M50 540C180 690 940 580 900 290C870 70 370 110 320 330" />
        <path className={styles.flightLineDraw} pathLength="1" d="M50 540C180 690 940 580 900 290C870 70 370 110 320 330" />
        <circle cx="320" cy="330" r="5" fill="currentColor" />
        <circle cx="320" cy="330" r="12" stroke="currentColor" opacity=".25" />
      </svg>
      <motion.div className={styles.heroCopy} style={{ y: motionEnabled ? copyY : 0 }}>
        <div className={styles.kicker}><span className={styles.statusDot} /> ALTREE · A NEW PERSPECTIVE</div>
        <h1 id="sky-heading">{(slogan.includes("\n") ? slogan : slogan.replace(/([，,])\s*/, "$1\n")).split("\n").filter(Boolean).map((line, i) => <span key={`${i}-${line}`}>{line}</span>)}</h1>
        <p>{siteInfo?.home_intro?.trim() || "从一场轻盈的飞行开始，让视野更远，让连接更近。腾树科技，探索低空与真实世界的更多可能。"}</p>
        <div className={styles.heroActions}>
          <Link className={styles.primaryLink} href="/products">探索飞行产品 <ArrowUpRight /></Link>
          <a className={styles.quietLink} href="#business">发现行业应用 <ArrowRight /></a>
        </div>
      </motion.div>
      <div className={styles.flightNote} aria-hidden="true"><span className={styles.noteMark}>↗</span><div>换个视角，世界更开阔。<small>A LITTLE HIGHER. A LOT MORE POSSIBLE.</small></div></div>
      <div className={styles.heroBottom}>
        <a href="#business" className={styles.scrollLink}><span>↓</span> 向下探索 <small>SCROLL TO DISCOVER</small></a>
        <span className={styles.heroCredit}>{imageFailed ? "飞行概念示意" : "飞行场景示意 · 非腾树产品实拍"}</span>
        <button className={styles.motionToggle} onClick={onToggleMotion} disabled={systemReducedMotion} aria-pressed={motionEnabled} aria-label={systemReducedMotion ? "已跟随系统减少动态效果" : motionEnabled ? "暂停页面动态" : "开启页面动态"}>
          <span aria-hidden="true">{motionEnabled ? "Ⅱ" : "▷"}</span>{systemReducedMotion ? "静态浏览" : motionEnabled ? "暂停动态" : "开启动态"}
        </button>
      </div>
    </section>
  );
}