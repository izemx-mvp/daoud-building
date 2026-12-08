import { ArrowUpRight, MoveUpRight } from "lucide-react";
import { useMotionValue, useReducedMotion, useSpring, motion } from "framer-motion";
import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { ProductArtwork } from "@/components/product-artwork";
import { getCategory, type Product } from "@/data/products";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const reduced = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), { stiffness: 170, damping: 22 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 170, damping: 22 });
  const category = getCategory(product.category);

  function onPointerMove(event: React.PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    rotateX.set(y * -8);
    rotateY.set(x * 8);
  }

  function resetTilt() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.article
      className="product-card"
      onPointerMove={onPointerMove}
      onPointerLeave={resetTilt}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      initial={reduced ? false : { opacity: 0, y: 18 }}
      {...(reduced ? {} : { whileInView: { opacity: 1, y: 0 } })}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay: Math.min(index % 4, 3) * 0.06 }}
    >
      <Link
        to="/produits/$categorie/$slug"
        params={{ categorie: product.category, slug: product.slug }}
        className="product-card-image"
        aria-label={`Voir la fiche ${product.name}`}
      >
        <span className="product-card-number">{String(index + 1).padStart(2, "0")}</span>
        <ProductArtwork category={product.category} compact label={product.name} />
        <span className="product-card-arrow"><MoveUpRight size={16} aria-hidden="true" /></span>
      </Link>
      <div className="product-card-copy">
        <p className="product-card-category">{category?.label}</p>
        <h3>
          <Link to="/produits/$categorie/$slug" params={{ categorie: product.category, slug: product.slug }}>
            {product.name}
          </Link>
        </h3>
        <p className="product-card-spec">{product.dimensions}</p>
        <div className="product-card-footer">
          {product.mass && <span>{product.mass}</span>}
          {product.thickness && <span>Ép. 6 / 8 cm</span>}
          {!product.mass && !product.thickness && <span>{category?.application}</span>}
          <Button asChild variant="ghost" size="icon" aria-label={`Demander un devis pour ${product.name}`}>
            <Link to="/contact" search={{ produit: product.slug }}>
              <ArrowUpRight size={17} />
            </Link>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}