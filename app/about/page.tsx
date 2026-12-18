"use client";
import Link from "next/link";
import Image from "next/image";
import { useCloudData } from "@/components/cloud-data-provider";
import { ContactForm } from "@/components/contact-form";
import { ArrowUpRight, Eyebrow } from "@/components/site-elements";




const values = [
  { index: "01", title: "可靠为先", copy: "以真实任务为标准，持续打磨产品体验与飞行能力。" },
  { index: "02", title: "开放协作", copy: "与行业伙伴共同探索技术与业务场景的有效连接。" },
  { index: "03", title: "面向未来", copy: "以长期视角建设低空能力，推动负责任的创新应用。" },
];

export default function AboutPage() {
  const { siteInfo, loading, error } = useCloudData();
  const company = siteInfo ?? { company_intro: "", vision: "", email: "", phone: "", address: "" };
  return (
    <div className="inner-page about-page">
      <section className="page-hero page-hero--about">
        <div className="page-hero__ambient" />
        <Eyebrow>ABOUT ALTREE / 03</Eyebrow>
        <h1>从天空出发，<br /><span>与未来同行。</span></h1>
        <p>腾树科技相信，新的飞行能力，将打开产业与生活的全新连接。</p>
        <div className="page-hero__bottom"><span>ALTREE TECHNOLOGY</span><span>关于腾树科技 ↓</span></div>
      </section>
      <section className="about-story section-pad">
        <div className="about-story__label"><Eyebrow>OUR STORY</Eyebrow><span>ALTREE / SHENZHEN</span></div>
        <div className="about-story__main"><h2>让低空成为<br /><span>值得信赖的力量。</span></h2><p>{company.company_intro}</p></div>
      </section>
      <section className="vision-section section-pad">
        <div className="vision-section__visual"><div className="vision-orbit vision-orbit--one" /><div className="vision-orbit vision-orbit--two" /><div className="vision-core">A</div><span className="vision-label vision-label--top">ALTITUDE / 000</span><span className="vision-label vision-label--bottom">A NEW POINT OF VIEW</span></div>
        <div className="vision-section__content"><Eyebrow>OUR VISION</Eyebrow><h2>{company.vision}</h2><p>以科技连接天空与地面，以可信赖的产品和协作伙伴共同推动低空经济走进更多产业现场。</p><Link href="/solutions" className="text-link">探索应用场景 <span>↗</span></Link></div>
      </section>
      <section className="values-section section-pad"><div className="values-section__head"><Eyebrow>WHAT WE BELIEVE</Eyebrow><h2>以长期主义，<br />回应每一次起飞。</h2></div><div className="values-list">{values.map((value) => <article key={value.index}><span>{value.index}</span><h3>{value.title}</h3><p>{value.copy}</p><ArrowUpRight /></article>)}</div></section>
      {(siteInfo?.author_name || siteInfo?.author_intro || siteInfo?.author_photo) && (
        <section className="section-pad border-t border-slate-100 bg-slate-50" aria-labelledby="author-heading">
          <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-[280px_1fr] md:gap-16">
            {siteInfo.author_photo && <Image unoptimized src={siteInfo.author_photo} alt={siteInfo.author_name ? siteInfo.author_name + "的照片" : "项目作者照片"} width={560} height={560} className="aspect-square w-full max-w-[280px] rounded-2xl object-cover" />}
            <div className={!siteInfo.author_photo ? "md:col-span-2" : ""}>
              <Eyebrow>PROJECT AUTHOR</Eyebrow>
              <h2 id="author-heading" className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">项目作者</h2>
              {siteInfo.author_name && <h3 className="mt-5 text-xl font-medium text-slate-900">{siteInfo.author_name}</h3>}
              {siteInfo.author_intro && <p className="mt-4 whitespace-pre-line text-base leading-8 text-slate-600">{siteInfo.author_intro}</p>}
            </div>
          </div>
        </section>
      )}
      <section className="contact-section section-pad" id="contact">
        {loading && <p>正在读取公司信息…</p>}{error && <p role="status">{error}</p>}
        <div className="contact-section__intro"><Eyebrow>CONTACT ALTREE</Eyebrow><h2>让我们开始<br /><span>一次对话。</span></h2><p>无论是产品咨询、行业合作，还是低空应用的想法，欢迎与我们联系。</p>
          <div className="contact-details"><a href={`mailto:${company.email}`}><span>电子邮箱</span>{company.email}<ArrowUpRight /></a><a href={`tel:${company.phone.replaceAll(" ", "")}`}><span>联系电话</span>{company.phone}<ArrowUpRight /></a><div><span>办公地点</span>{company.address}</div></div>
        </div>
        <div className="contact-section__form"><ContactForm /></div>
      </section>
    </div>
  );
}





