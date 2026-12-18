import { ProductsCatalog } from "@/components/products-catalog";
import { Eyebrow } from "@/components/site-elements";

export const metadata = { title: "产品与机型 — 腾树科技 Altree" };

export default function ProductsPage() {
  return (
    <div className="inner-page products-page">
      <section className="page-hero page-hero--products">
        <div className="page-hero__ambient" />
        <Eyebrow>ALTREE FLIGHT SYSTEMS / 01</Eyebrow>
        <h1>飞行的边界，<br /><span>由任务定义。</span></h1>
        <p>面向多元行业场景，构建更智能、更可靠的空中作业能力。</p>
        <div className="page-hero__bottom"><span>PRODUCT COLLECTION</span><span>探索腾树产品系列 ↓</span></div>
      </section>
      <section className="catalog-section section-pad">
        <div className="catalog-intro"><div><Eyebrow>PRODUCT COLLECTION</Eyebrow><h2>为真实场景<br />而设计。</h2></div><p>每一款飞行平台，都是对任务需求的深入回应。悬停卡片，了解产品能力与关键参数。</p></div>
        <ProductsCatalog />
      </section>
    </div>
  );
}
