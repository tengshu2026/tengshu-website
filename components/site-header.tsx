"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/components/site-elements";

const navItems = [
  { href: "/", label: "首页" },
  { href: "/products", label: "产品" },
  { href: "/shop", label: "商城" },
  { href: "/solutions", label: "解决方案" },
  { href: "/about", label: "关于我们" },
];

export function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <BrandMark />
        <button className={`menu-toggle ${open ? "is-open" : ""}`} aria-label={open ? "关闭导航" : "打开导航"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
        <nav className={`main-nav ${open ? "main-nav--open" : ""}`} aria-label="主导航">
          {navItems.map((item) => {
            const active = item.href === "/" ? path === "/" : path.startsWith(item.href);
            return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={active ? "is-active" : ""} onClick={() => setOpen(false)}>{item.label}</Link>;
          })}
          <Link href="/about#contact" className="nav-contact" onClick={() => setOpen(false)}>联系我们 <span>↗</span></Link>
        </nav>
      </div>
    </header>
  );
}