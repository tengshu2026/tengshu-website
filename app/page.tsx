"use client";

import Link from "next/link";
import { MotionConfig } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { HeroBanner } from "@/components/hero-banner";
import { BusinessExplorer } from "@/components/business-explorer";
import { ProductCard } from "@/components/product-card";
import { ArrowRight, ArrowUpRight } from "@/components/site-elements";
import { useCloudData } from "@/components/cloud-data-provider";
import styles from "@/components/home-sky.module.css";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const getReducedMotion = () => window.matchMedia(reducedMotionQuery).matches;
const getServerReducedMotion = () => true;

const advantages = [
  { number: "01", title: "飞得稳", english: "FLIGHT PLATFORM", copy: "以可靠、灵活的飞行平台为基础，让每一次任务从容起飞。" },
  { number: "02", title: "看得清", english: "SMART PERCEPTION", copy: "融合空中视角与多元感知，把复杂环境变成清晰、可用的信息。" },
  { number: "03", title: "用得好", english: "BUILT TOGETHER", copy: "从你的真实需求出发，一起找到技术与场景之间恰好的连接。" },
];

export default function HomePage() {
  const { products, solutions, siteInfo, loading, error } = useCloudData();
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, getServerReducedMotion);
  const [paused, setPaused] = useState(false);
  const motionEnabled = !paused && !reducedMotion;
  const featured = products.filter(item => item.featured && item.isPublished).slice(0, 3);
  const fallback = loading || error || !solutions.length;

  return (
    <MotionConfig reducedMotion={motionEnabled ? "user" : "always"}>
      <div className={styles.home} data-motion={motionEnabled ? "on" : "off"}>
        <HeroBanner motionEnabled={motionEnabled} onToggleMotion={() => setPaused(value => !value)} systemReducedMotion={Boolean(reducedMotion)} />
        <section className={`${styles.section} ${styles.intro}`} aria-labelledby="intro-heading">
          <div className={styles.introLabel}><span className={styles.kicker}>01 / HELLO, WE ARE ALTREE</span><span className={styles.introSymbol} aria-hidden="true">↗</span></div>
          <div className={styles.introContent}><h2 id="intro-heading">不止于飞行。<br /><span>更在于，抵达。</span></h2><div className={styles.introBottom}><p>{siteInfo?.company_intro?.trim() || "我们关注天空，也关心脚下的土地。腾树科技专注无人机与低空应用，让每一次起飞，都与真实世界的需求相连。"}</p><Link className={styles.circleLink} href="/about" aria-label="了解腾树科技"><ArrowUpRight /></Link></div></div>
        </section>
        <BusinessExplorer solutions={solutions} useFallback={fallback} motionEnabled={motionEnabled} />
        <section className={`${styles.section} ${styles.products}`} aria-labelledby="products-heading">
          <div className={styles.sectionHeading}><div><span className={styles.kicker}>03 / BUILT FOR YOUR NEXT FLIGHT</span><h2 id="products-heading">让好想法，<br /><span>有起飞的力量。</span></h2></div><Link className={styles.quietLink} href="/products">探索飞行产品 <ArrowUpRight /></Link></div>
          {!error && featured.length > 0 ? <div className={`product-grid product-grid--featured ${styles.productGrid}`}>{featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className={styles.productInvitation}>
            <div className={styles.invitationArt} aria-hidden="true"><span className={styles.invitationOrbit} /><span className={styles.invitationOrbitTwo} /><svg viewBox="0 0 120 120" fill="none"><path d="M20 82 92 22 68 98 52 64 20 82Z" stroke="currentColor" strokeWidth="1.3" /><path d="m52 64 40-42" stroke="currentColor" strokeWidth="1.3" /></svg><span className={styles.invitationLabel}>YOUR NEXT PERSPECTIVE</span></div>
            <div><span className={styles.kicker}>从需求出发，而不止于参数</span><h3>下一次起飞，<br />你想解决什么？</h3><p>巡查一片林地，记录一座城市，或连接一段距离。告诉我们你的场景，一起探索合适的飞行平台与应用方案。</p><Link className={styles.primaryLink} href="/about#contact">聊聊我的需求 <ArrowUpRight /></Link><Link className={styles.quietLink} href="/shop">浏览展示商城 <ArrowRight /></Link></div>
          </div>}
        </section>
        <section className={`${styles.section} ${styles.advantages}`} aria-labelledby="advantages-heading"><div className={styles.advantageHeading}><span className={styles.kicker}>THE ALTREE APPROACH</span><h2 id="advantages-heading">技术有深度，体验有温度。</h2></div><div className={styles.advantageGrid}>{advantages.map(item => <article key={item.number}><div className={styles.advantageTop}><span>{item.number} /</span><ArrowUpRight /></div><h3>{item.title}<small>{item.english}</small></h3><p>{item.copy}</p></article>)}</div></section>
        <section className={styles.contact} aria-labelledby="contact-heading"><div className={styles.contactOrbit} aria-hidden="true" /><div><span className={styles.kicker}>GOOD IDEAS START WITH A CONVERSATION</span><h2 id="contact-heading">你的下一种可能，<br />我们一起探索。</h2><Link className={styles.primaryLink} href="/about#contact">与腾树聊一聊 <ArrowUpRight /></Link></div><span className={styles.contactWord} aria-hidden="true">Let&apos;s fly.</span></section>
      </div>
    </MotionConfig>
  );
}