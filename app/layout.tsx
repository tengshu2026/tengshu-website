import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-elements";
import { CloudDataProvider } from "@/components/cloud-data-provider";

export const metadata: Metadata = { title: "腾树科技 Altree — 让低空连接更多可能", description: "腾树科技（Altree）专注无人机与低空经济，以智能飞行技术连接产业未来。" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body><CloudDataProvider><SiteHeader /><main className="min-h-screen">{children}</main><SiteFooter /></CloudDataProvider></body></html>;
}
