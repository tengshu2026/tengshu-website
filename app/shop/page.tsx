import Image from "next/image";
import { ShopCatalog } from "@/components/shop-catalog";
export const metadata = { title: "腾树商城 — 腾树科技 Altree" };
export default function ShopPage() { return <main className="shop-page">
  <section className="shop-hero"><Image src="https://images.unsplash.com/photo-1506947411487-a56738267384?auto=format&fit=crop&w=2400&q=90" alt="无人机在明亮开阔的天空中飞行" fill priority sizes="100vw"/><div className="shop-hero__shade"/><div className="shop-hero__content"><span>ALTREE ONLINE STORE</span><h1>从空中视角，<br/>探索更多可能。</h1><p>精选飞行设备、专业载荷与行业服务</p><a href="#catalog">探索产品 ↓</a></div></section>
  <section className="shop-catalog" id="catalog"><div className="shop-heading"><div><span>ALTREE PRODUCTS</span><h2>为每一次飞行，<br/>准备恰到好处。</h2></div><p>从专业飞行平台到实用配件与服务，<br/>找到适合你的低空解决方案。</p></div><ShopCatalog/></section>
</main>; }
