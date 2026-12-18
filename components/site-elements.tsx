"use client";
import Link from "next/link";
import { useCloudData } from "@/components/cloud-data-provider";
import Image from "next/image";

const links = [
  { href: "/products", label: "探索产品" },
  { href: "/solutions", label: "行业方案" },
  { href: "/about", label: "了解腾树" },
];

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" aria-label="Altree 腾树科技首页" className={`brand-mark ${compact ? "brand-mark--compact" : ""}`}>
      <Image className="brand-mark__icon" src="/images/altree-mark.png" alt="Altree 蓝色几何树形标志" width={54} height={48} priority />
      <span className="brand-mark__word">
        <span>ALTREE</span>
        {!compact && <small>腾树科技</small>}
      </span>
    </Link>
  );
}

export function ArrowUpRight({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.5 15.5 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function ArrowRight() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <div className="eyebrow"><span className="eyebrow__line" />{children}</div>;
}

export function SectionTitle({ eyebrow, title, copy, align = "left" }: { eyebrow: string; title: React.ReactNode; copy?: string; align?: "left" | "center" }) {
  return (
    <div className={`section-title section-title--${align}`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </div>
  );
}

export function SiteFooter() {
  const { siteInfo } = useCloudData();
  return (
    <footer className="site-footer">
      <div className="site-footer__top">
        <div>
          <BrandMark />
          <p className="site-footer__statement">从天空出发，<br />为真实世界创造价值。</p>
        </div>
        <div className="site-footer__contact">
          <span className="eyebrow">保持联系</span>
          <a href={`mailto:${siteInfo?.email ?? ""}`}>{siteInfo?.email ?? ""} <ArrowUpRight /></a>
          <span className="muted">{siteInfo?.address ?? ""}</span>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© 2026 {siteInfo?.brand_name ?? "ALTREE"} {siteInfo?.company_name ?? "腾树科技"}</span>
        <div>{links.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div>
        <span>飞向更好的可能</span>
      </div>
    </footer>
  );
}







