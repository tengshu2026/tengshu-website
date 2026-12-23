"use client";
import Link from "next/link";
import { HeroBanner } from "@/components/hero-banner";
import { ProductCard } from "@/components/product-card";
import { ArrowRight, ArrowUpRight, Eyebrow, SectionTitle } from "@/components/site-elements";
import { useCloudData } from "@/components/cloud-data-provider";
import { fallbackSolutions } from "@/lib/fallback-solutions";

const advantages = [
  { number: "01", title: "飞行平台", copy: "以可靠、灵活的飞行平台为基础，面向多样任务持续优化产品能力。" },
  { number: "02", title: "智能感知", copy: "融合空中视角与多元传感能力，让环境信息成为清晰、可用的判断依据。" },
  { number: "03", title: "场景共创", copy: "深入理解行业真实需求，与客户和伙伴共同探索低空应用的落地路径。" },
];
export default function HomePage() {
  const { products, solutions, siteInfo, loading, error } = useCloudData();
  const featured = products.filter((item) => item.featured && item.isPublished);
  const solutionItems = error ? fallbackSolutions : solutions.slice(0, 3);
  return <>
    <HeroBanner />
    <section className="intro-section section-pad"><div className="intro-section__label"><Eyebrow>WHO WE ARE</Eyebrow><span>01 / 04</span></div><div className="intro-section__content"><p className="intro-section__lead">天空不只是新的空间，<br /><span>更是连接未来的方式。</span></p><div className="intro-section__bottom"><p>{siteInfo?.home_intro ?? (loading ? "正在读取品牌信息…" : "")}</p><Link className="round-link" href="/about" aria-label="了解腾树科技"><ArrowUpRight /></Link></div></div></section>
    <section className="products-section section-pad"><div className="section-head-row"><SectionTitle eyebrow="FLIGHT SYSTEMS" title={<>为不同任务，<br />构建可靠飞行力。</>} copy="从复杂环境中的专业作业，到产业场景的规模化应用。" /><Link href="/products" className="text-link text-link--desktop">查看全部产品 <ArrowRight /></Link></div>{loading ? <div className="empty-state">正在读取产品…</div> : error ? <div className="solution-teaser-grid">{fallbackSolutions.map((item) => <Link className="solution-teaser" href="/solutions" key={item.id} style={{ backgroundImage: `linear-gradient(180deg, transparent 35%, rgba(0,0,0,.8)), url(${item.image})` }}><span>{item.number} / {item.english}</span><div><h3>{item.name}</h3><p>{item.intro}</p></div><span className="solution-teaser__arrow"><ArrowUpRight /></span></Link>)}</div> : featured.length ? <div className="product-grid product-grid--featured">{featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="empty-state">暂无精选产品</div>}<Link href="/products" className="button button--outline mobile-all-link">探索全部产品 <ArrowRight /></Link></section>
    <section className="advantages-section section-pad"><div className="advantages-section__top"><SectionTitle eyebrow="WHY ALTREE" title={<>技术向前一步，<br />应用才能更近一步。</>} /><p>以飞行能力为起点，<br />以真实世界的价值为方向。</p></div><div className="advantage-list">{advantages.map((item) => <article key={item.number} className="advantage-item"><span className="advantage-item__num">{item.number}</span><h3>{item.title}</h3><p>{item.copy}</p><span className="advantage-item__arrow">↗</span></article>)}</div></section>
    <section className="solutions-teaser section-pad"><div className="section-head-row"><SectionTitle eyebrow="APPLICATIONS" title={<>让低空能力，<br />进入更多产业现场。</>} copy="从农业、能源到应急与物流，探索无人机在真实场景中的更多可能。" /><Link href="/solutions" className="text-link text-link--desktop">查看全部场景 <ArrowRight /></Link></div>{loading ? <div className="empty-state">正在读取方案…</div> : <div className="solution-teaser-grid">{solutionItems.map((item) => <Link className="solution-teaser" href="/solutions" key={item.id} style={{ backgroundImage: `linear-gradient(180deg, transparent 35%, rgba(0,0,0,.8)), url(${item.image})` }}><span>{item.number} / {item.english}</span><div><h3>{item.name}</h3><p>{item.intro}</p></div><span className="solution-teaser__arrow"><ArrowUpRight /></span></Link>)}</div>}<Link href="/solutions" className="button button--outline mobile-all-link">探索行业方案 <ArrowRight /></Link></section>
    <section className="home-cta section-pad"><Eyebrow>LET&apos;S BUILD THE FUTURE</Eyebrow><h2>一起探索低空<br /><span>更好的可能。</span></h2><Link className="button button--light" href="/about#contact">联系腾树科技 <ArrowRight /></Link><div className="home-cta__watermark">ALTREE</div></section>
  </>;
}
