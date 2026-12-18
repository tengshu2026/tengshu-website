"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { motion } from "motion/react";
import { requirePg } from "@/lib/cloudbase";
export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [pending, setPending] = useState(false);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setStatus("idle");
    const form = event.currentTarget;
    if (!form.reportValidity()) { setStatus("error"); return; }
    const data = new FormData(form);
    setPending(true);
    try {
      const db = await requirePg();
      const { error } = await db.from("messages").insert({ name: String(data.get("name") ?? "").trim(), email: String(data.get("email") ?? "").trim(), phone: String(data.get("phone") ?? "").trim() || null, company: String(data.get("company") ?? "").trim() || null, content: String(data.get("message") ?? "").trim() });
      if (error) throw error;
      setStatus("success"); form.reset();
    } catch (error) { console.error("Message submission failed", error); setStatus("error"); }
    finally { setPending(false); }
  }
  return <motion.form className="contact-form" onSubmit={handleSubmit} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .6 }}><div className="form-grid"><label><span>您的称呼 <i>*</i></span><input name="name" placeholder="怎么称呼您" autoComplete="name" required minLength={2} maxLength={40} /></label><label><span>电子邮箱 <i>*</i></span><input name="email" type="email" placeholder="name@company.com" autoComplete="email" required maxLength={120} /></label><label><span>联系电话</span><input name="phone" type="tel" placeholder="+86 请输入联系电话" autoComplete="tel" maxLength={30} /></label><label><span>公司名称</span><input name="company" placeholder="公司 / 机构" autoComplete="organization" maxLength={100} /></label></div><label className="form-message"><span>想了解什么 <i>*</i></span><textarea name="message" placeholder="请简单描述您的需求或合作想法" rows={4} required minLength={8} maxLength={1200} /></label><div className="form-bottom"><p>提交即表示您同意我们为回复咨询而使用以上联系信息。</p><button className="button button--light" type="submit" disabled={pending}>{pending ? "正在提交…" : "提交留言"}<span aria-hidden="true">↗</span></button></div><div className="form-feedback" aria-live="polite">{status === "success" && <span className="form-feedback--success">留言已提交。感谢您的关注，我们会尽快与您联系。</span>}{status === "error" && <span className="form-feedback--error">留言提交失败，请稍后重试或检查网络连接。</span>}</div></motion.form>;
}


