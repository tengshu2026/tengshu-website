"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCloudData } from "@/components/cloud-data-provider";

const categories = ["全部", "无人机整机", "机载载荷", "配件耗材", "服务与方案"];
export function ShopCatalog() {
  const { shopProducts, loading, error } = useCloudData();
  const [category, setCategory] = useState("全部");
  // Author information belongs on About, not in the product catalog.
  const items = useMemo(() => shopProducts.filter((item) =>
    item.name.trim() !== "项目作者" && (category === "全部" || item.category === category)
  ), [category, shopProducts]);
  if (loading) return <div className="shop-empty">正在读取商品…</div>;
  if (error) return <div className="shop-empty">暂无商品</div>;
  return <><div className="shop-filters" role="group" aria-label="商品分类">{categories.map((item) => <button key={item} className={category === item ? "is-selected" : ""} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div>{items.length ? <div className="shop-grid">{items.map((item) => <article className="shop-card" key={item.id}><div className="shop-card__image"><Image src={item.image} alt={item.name} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" /></div><div className="shop-card__body"><span className="shop-card__category">{item.category}</span><h2>{item.name}</h2><p className="shop-card__selling">{item.selling}</p><p className="shop-card__scene">适用：{item.scene}</p><div className="shop-card__bottom"><strong>{item.price}</strong><Link href="/about#contact">咨询购买 <span>→</span></Link></div></div></article>)}</div> : <div className="shop-empty">该分类暂无商品，敬请期待。</div>}</>;
}
