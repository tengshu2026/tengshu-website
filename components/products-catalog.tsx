"use client";
import { useCloudData } from "@/components/cloud-data-provider";
import type { Product } from "@/lib/mock-data";
import { ProductCard } from "@/components/product-card";
import { useMemo, useState } from "react";

const categories = [{ id: "all", label: "全部产品" }, { id: "enterprise", label: "行业级无人机" }, { id: "agriculture", label: "农业植保" }, { id: "inspection", label: "智能巡检" }, { id: "logistics", label: "低空物流" }];
export function ProductsCatalog() {
  const { products, loading, error } = useCloudData();
  const [active, setActive] = useState("all");
  const filtered = useMemo(() => products.filter((product: Product) => product.isPublished && (active === "all" || product.category === active)), [active, products]);
  if (loading) return <div className="empty-state"><span>正在读取产品…</span></div>;
  if (error) return <div className="empty-state"><span>{error}</span></div>;
  return <><div className="filter-row" role="group" aria-label="按产品类别筛选">{categories.map((item) => <button key={item.id} className={active === item.id ? "filter-chip is-selected" : "filter-chip"} aria-pressed={active === item.id} onClick={() => setActive(item.id)}>{item.label}</button>)}</div>{filtered.length ? <div className="product-grid">{filtered.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div> : <div className="empty-state"><span>暂无产品</span><p>该类别目前没有可展示的机型，敬请期待。</p></div>}</>;
}
