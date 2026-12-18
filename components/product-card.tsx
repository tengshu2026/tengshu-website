"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import type { Product } from "@/lib/mock-data";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((current) => !current);
  return (
    <motion.article
      className="product-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.65, delay: Math.min(index * 0.08, 0.24), ease: [0.22, 1, 0.36, 1] }}
      onHoverStart={() => setFlipped(true)}
      onHoverEnd={() => setFlipped(false)}
      onClick={(event) => { if ((event.nativeEvent as PointerEvent).pointerType === "touch") toggle(); }}
      role="button"
      tabIndex={0}
      aria-label={`${product.name}，查看产品介绍和参数`}
      aria-pressed={flipped}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(); } }}
    >
      <motion.div className="product-card__inner" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.72, ease: [0.2, 0.7, 0.2, 1] }}>
        <div className="product-card__face product-card__front">
          <div className="product-card__visual"><Image src={product.image} alt={`${product.name} 无人机实景`} fill sizes="(max-width: 760px) 92vw, 30vw" /></div>
          <div className="product-card__meta">
            <div><span className="product-card__category">{product.categoryLabel}</span><h3>{product.name}</h3></div>
            <span className="product-card__plus" aria-hidden="true">↗</span>
          </div>
          <p className="product-card__tagline">{product.tagline}</p>
          <span className="product-card__hint">悬停 / 点击探索 <span>↻</span></span>
        </div>
        <div className="product-card__face product-card__back" aria-hidden={!flipped}>
          <span className="product-card__category">{product.categoryLabel}</span>
          <h3>{product.name}</h3>
          <p className="product-card__description">{product.description}</p>
          <p className="product-card__applications"><span>适用场景</span>{product.applications}</p>
          <div className="product-card__specs">
            {product.specs.map((spec) => <div key={spec.label}><span>{spec.label}</span><strong>{spec.value}</strong></div>)}
          </div>
          <span className="product-card__back-hint">点击或移开，返回产品视图</span>
        </div>
      </motion.div>
    </motion.article>
  );
}




