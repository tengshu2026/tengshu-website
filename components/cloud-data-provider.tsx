"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { requirePg } from "@/lib/cloudbase";
import type { Product, Solution } from "@/lib/mock-data";

export type SiteInfo = {
  company_name: string; brand_name: string; home_slogan: string; home_intro: string;
  company_intro: string; vision: string; phone: string; email: string; address: string;
  author_photo?: string; author_name?: string; author_intro?: string;
};
type ShopProduct = { id: string; category: string; name: string; price: string; selling: string; scene: string; image: string; sort_order: number };
type DataContextValue = { products: Product[]; shopProducts: ShopProduct[]; solutions: Solution[]; siteInfo: SiteInfo | null; loading: boolean; error: boolean };
const DataContext = createContext<DataContextValue | null>(null);

export function CloudDataProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<DataContextValue>({ products: [], shopProducts: [], solutions: [], siteInfo: null, loading: true, error: false });
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const db = await requirePg();
        const [productRes, solutionRes, infoRes] = await Promise.all([
          db.from("products").select("*").order("sort_order", { ascending: true }),
          db.from("solutions").select("*").order("sort_order", { ascending: true }),
          db.from("site_info").select("*").limit(1),
        ]);
        if (productRes.error) throw productRes.error;
        if (solutionRes.error) throw solutionRes.error;
        if (infoRes.error) throw infoRes.error;
        const rows = (productRes.data ?? []) as Record<string, unknown>[];
        const productRows = rows.filter((row) => row.kind === "catalog" && row.is_published !== false);
        const shopRows = rows.filter((row) => row.kind === "shop" && row.is_published !== false);
        if (!active) return;
        setValue({
          products: productRows.map((row) => ({ id: String(row.id), name: String(row.name), category: String(row.category), categoryLabel: String(row.category_label ?? row.category), tagline: String(row.tagline ?? ""), description: String(row.description ?? ""), image: String(row.image ?? ""), applications: String(row.applications ?? ""), featured: Boolean(row.featured), isPublished: Boolean(row.is_published), specs: Array.isArray(row.specs) ? row.specs as Product["specs"] : [] })),
          shopProducts: shopRows.map((row) => ({ id: String(row.id), category: String(row.category), name: String(row.name), price: String(row.price), selling: String(row.selling), scene: String(row.scene), image: String(row.image), sort_order: Number(row.sort_order ?? 0) })),
          solutions: (solutionRes.data ?? []) as Solution[], siteInfo: ((infoRes.data ?? [])[0] as SiteInfo | undefined) ?? null, loading: false, error: false,
        });
      } catch (error) {
        // CloudBase remains the primary data source. The public site silently falls
        // back to its built-in content so a temporary database/network failure does
        // not expose a technical error message to visitors.
        console.error("CloudBase data load failed", error);
        if (active) setValue((current) => ({ ...current, loading: false, error: true }));
      }
    }
    void load();
    const refresh = () => { if (document.visibilityState === "visible") void load(); };
    window.addEventListener("altree:content-updated", refresh);
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("altree:content-updated", refresh); window.removeEventListener("focus", refresh); };
  }, []);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
export function useCloudData() {
  const value = useContext(DataContext);
  if (!value) throw new Error("useCloudData must be used inside CloudDataProvider");
  return value;
}
