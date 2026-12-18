"use client";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useCloudData } from "@/components/cloud-data-provider";
import { ArrowRight } from "@/components/site-elements";
export function HeroBanner() {
  const { siteInfo } = useCloudData();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const backgroundY = useTransform(scrollYProgress, [0, 1], [0, 94]);
  const productY = useTransform(scrollYProgress, [0, 1], [0, 46]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 24]);
  return <section className="hero" ref={ref}><motion.div className="hero__ambient" style={{ y: backgroundY }} aria-hidden="true" /><div className="hero__cloud hero__cloud--one" aria-hidden="true" /><div className="hero__cloud hero__cloud--two" aria-hidden="true" /><div className="hero__light-trail" aria-hidden="true" /><div className="hero__grid" aria-hidden="true" /><motion.div className="hero__copy" style={{ y: textY }}><motion.div className="hero__eyebrow" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .15 }}><span /> LOW ALTITUDE. NEW POSSIBILITIES.</motion.div><motion.h1 initial={{ opacity: 0, y: 35, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.1, delay: .3, ease: [0.22, 1, 0.36, 1] }}>{(siteInfo?.home_slogan ?? "让低空，\n连接更多可能。").split("\n").map((line) => <span key={line}>{line}</span>)}</motion.h1><motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .65 }}>{siteInfo?.home_intro ?? ""}</motion.p><motion.div className="hero__actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .85 }}><Link className="button button--light" href="/products">探索产品 <ArrowRight /></Link><Link className="text-link" href="/solutions">发现行业方案 <span>↗</span></Link></motion.div></motion.div><motion.div className="hero__product" style={{ y: productY }} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 2.2, delay: .15, ease: [0.2, 0.7, 0.2, 1] }}><Image src="https://images.pexels.com/photos/1757697/pexels-photo-1757697.jpeg?auto=compress&cs=tinysrgb&w=2400" alt="无人机掠过云雾山脊的航拍实景" fill priority sizes="100vw" /></motion.div><div className="hero__index"><span>01</span><i /> <span>06</span></div><div className="hero__scroll"><span>SCROLL TO EXPLORE</span><i /></div><div className="hero__side-label">ALTREE FLIGHT SYSTEMS</div></section>;
}
