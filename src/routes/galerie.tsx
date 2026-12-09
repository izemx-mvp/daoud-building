import { useCallback, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

import { SwooshWord } from "@/components/brand/swoosh";
import { GalleryArt } from "@/components/gallery-art";
import { CtaBand, PageIntro } from "@/components/page-sections";
import { galleryFilters, galleryItems, type GalleryItem } from "@/data/gallery";
import { photos } from "@/data/photos";

export const Route = createFileRoute("/galerie")({
  head: () => ({
    meta: [
      { title: "Galerie produits — Daoud Building" },
      {
        name: "description",
        content:
          "Découvrez les illustrations des gammes agglos, hourdis, bordures et pavés de Daoud Building.",
      },
      { property: "og:title", content: "Galerie produits — Daoud Building" },
      {
        property: "og:description",
        content: "Les gammes de produits préfabriqués en béton Daoud Building.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

function Lightbox({
  items,
  index,
  onClose,
  onIndex,
}: {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onIndex: (index: number) => void;
}) {
  const startX = useRef<number | null>(null);
  const item = index !== null ? items[index] : undefined;
  const go = useCallback(
    (delta: number) => {
      if (index === null) return;
      onIndex((index + delta + items.length) % items.length);
    },
    [index, items.length, onIndex],
  );
  const filter = galleryFilters.find((f) => f.id === item?.category);

  return (
    <DialogPrimitive.Root open={index !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="lightbox-overlay" />
        <DialogPrimitive.Content
          className="lightbox"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") go(1);
            if (event.key === "ArrowLeft") go(-1);
          }}
          onPointerDown={(event) => {
            startX.current = event.clientX;
          }}
          onPointerUp={(event) => {
            if (startX.current === null) return;
            const dx = event.clientX - startX.current;
            startX.current = null;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          }}
        >
          {item && (
            <>
              {item.imagePath && (
                <AnimatePresence initial={false}>
                  <motion.img
                    key={item.id}
                    src={item.imagePath}
                    alt=""
                    aria-hidden="true"
                    className="lightbox-ambient"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                  />
                </AnimatePresence>
              )}
              <span className="lightbox-index" aria-hidden="true">
                {String((index ?? 0) + 1).padStart(2, "0")}
              </span>
              <div className="lightbox-stage">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={item.id}
                    className={`lightbox-art${item.imagePath ? " is-photo" : ""}`}
                    initial={{ opacity: 0, clipPath: "inset(8% 8% 8% 8%)" }}
                    animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <GalleryArt item={item} annotate />
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="lightbox-bar">
                <div>
                  <span className="mono lightbox-count tabular-nums">
                    FIG. {String((index ?? 0) + 1).padStart(2, "0")} /{" "}
                    {String(items.length).padStart(2, "0")} · {filter?.label} · ← → pour naviguer
                  </span>
                  <DialogPrimitive.Title className="lightbox-title">
                    {item.title}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="lightbox-caption">
                    {item.caption}
                  </DialogPrimitive.Description>
                </div>
                <div className="lightbox-controls">
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => go(-1)}
                    aria-label="Image précédente"
                  >
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => go(1)}
                    aria-label="Image suivante"
                  >
                    <ChevronRight aria-hidden="true" />
                  </button>
                  <DialogPrimitive.Close className="icon-button" aria-label="Fermer">
                    <X aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function GalleryPage() {
  const [filter, setFilter] = useState<(typeof galleryFilters)[number]["id"]>("tous");
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const visible =
    filter === "tous" ? galleryItems : galleryItems.filter((item) => item.category === filter);

  return (
    <>
      <PageIntro
        photo={photos.sitePanorama}
        eyebrow="Galerie"
        index="04"
        crumbs={[{ label: "Galerie" }]}
        title={
          <>
            Notre activité en <SwooshWord>images</SwooshWord>.
          </>
        }
        description="Le site, l’unité de production et les gammes de préfabriqué béton de Daoud Building."
      />
      <section className="section-space container-wide">
        <LayoutGroup>
          <div className="gallery-filters" role="group" aria-label="Filtrer la galerie">
            {galleryFilters.map((item) => {
              const active = filter === item.id;
              const count =
                item.id === "tous"
                  ? galleryItems.length
                  : galleryItems.filter((g) => g.category === item.id).length;
              return (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={active}
                  className={`gallery-filter${active ? " is-active" : ""}`}
                  onClick={() => setFilter(item.id)}
                >
                  {active && (
                    <motion.span layoutId="gallery-filter-pill" className="gallery-filter-pill" />
                  )}
                  <span className="gallery-filter-label">{item.label}</span>
                  <span className="gallery-filter-count mono">{count}</span>
                </button>
              );
            })}
          </div>
          <motion.ul layout={!reduce} className="gallery-grid">
            <AnimatePresence mode="popLayout">
              {visible.map((item, index) => (
                <motion.li
                  key={item.id}
                  layout={!reduce}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className={`gallery-tile gallery-tile-${index % 6}${item.imagePath ? " is-photo" : ""}`}
                >
                  <button
                    type="button"
                    className="gallery-tile-button crop-marks"
                    onClick={() => setOpen(index)}
                    aria-label={`Agrandir : ${item.title}`}
                  >
                    <span className="gallery-tile-art">
                      <GalleryArt item={item} />
                    </span>
                    <span className="gallery-tile-fig mono" aria-hidden="true">
                      FIG. {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="gallery-tile-caption">
                      <span className="mono">
                        {galleryFilters.find((f) => f.id === item.category)?.label}
                      </span>
                      <strong>{item.title}</strong>
                      <span>{item.caption}</span>
                    </span>
                    <span className="gallery-tile-expand" aria-hidden="true">
                      <Expand size={16} />
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
      </section>
      <Lightbox items={visible} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
      <CtaBand />
    </>
  );
}
