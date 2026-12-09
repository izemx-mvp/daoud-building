import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowUpRight, FileDown, Info } from "lucide-react";

import { Eyebrow } from "@/components/brand/block-stack";
import { Swoosh, SwooshWord } from "@/components/brand/swoosh";
import { CtaBand, PageIntro, SectionHeading } from "@/components/page-sections";
import { Photo } from "@/components/photo";
import { ProductArtwork } from "@/components/product-artwork";
import { Reveal } from "@/components/reveal";
import { RangeObject3D } from "@/components/three/lazy";
import { site } from "@/config/site";
import { galleryItems } from "@/data/gallery";
import { rangePhotos } from "@/data/photos";
import {
  getCategory,
  getProductsInCategory,
  productCategories,
  type Product,
} from "@/data/products";

export const Route = createFileRoute("/production/$categorie")({
  beforeLoad: ({ params }) => {
    if (!getCategory(params.categorie)) throw notFound();
  },
  head: ({ params }) => {
    const category = getCategory(params.categorie);
    const title = category
      ? `${category.title} — fiche technique — Daoud Building`
      : "Gamme — Daoud Building";
    return {
      meta: [
        { title },
        {
          name: "description",
          content: category?.description ?? "Préfabriqué béton Daoud Building.",
        },
      ],
    };
  },
  component: RangePage,
});

type Column = { key: keyof Product | "thicknessChoice"; label: string };

const COLUMNS: Column[] = [
  { key: "dimensions", label: "Dimensions" },
  { key: "thicknessChoice", label: "Épaisseur" },
  { key: "length", label: "Longueur" },
  { key: "height", label: "Hauteur" },
  { key: "wall", label: "Paroi" },
  { key: "mass", label: "Masse" },
  { key: "tolerance", label: "Tolérance" },
  { key: "pallet", label: "m² / palette" },
  { key: "files", label: "Conditionnement" },
];

function cell(product: Product, key: Column["key"], thickness: string) {
  if (key === "thicknessChoice") return product.thickness ? thickness : undefined;
  const value = product[key];
  if (typeof value === "string") return value;
  return undefined;
}

/** Unit read from the column's own values (never assumed). */
function columnUnit(items: Product[], key: Column["key"], thickness: string) {
  for (const product of items) {
    const value = cell(product, key, thickness);
    const match = value?.match(/(mm|cm|kg|m²|m)(?![a-zà-ÿ])/i);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

function RangePage() {
  const { categorie } = Route.useParams();
  const category = getCategory(categorie);
  if (!category) throw notFound();
  const items = getProductsInCategory(category.id);
  const thicknesses = items.find((p) => p.thickness)?.thickness;
  const [thickness, setThickness] = useState<string>(thicknesses?.[1] ?? thicknesses?.[0] ?? "");
  const columns = COLUMNS.filter((column) => items.some((p) => cell(p, column.key, thickness)));
  const lead = items.at(-1);
  // Row hover / focus in the spec table drives the 3D object (and its 2D poster).
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const shown = items.find((p) => p.slug === activeSlug) ?? lead;
  const mm = thickness === "6 cm" ? 6 : thickness === "8 cm" ? 8 : undefined;

  // Highlight the row targeted by a hash (redirects from former product pages).
  const [target, setTarget] = useState("");
  useEffect(() => {
    const update = () => setTarget(decodeURIComponent(window.location.hash.slice(1)));
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [categorie]);
  useEffect(() => {
    if (!target) return;
    const row = document.getElementById(target);
    if (row) row.scrollIntoView({ block: "center" });
  }, [target]);

  const others = productCategories.filter((c) => c.id !== category.id);

  return (
    <>
      <PageIntro
        eyebrow={`Gamme ${category.index} · Préfabriqué béton`}
        index={category.index}
        crumbs={[{ label: "Notre production", to: "/production" }, { label: category.label }]}
        title={
          <>
            {category.title.split(" ")[0]} <SwooshWord>béton</SwooshWord>
          </>
        }
        description={category.description}
        aside={
          <div className="range-hero-art range-hero-art-3d">
            <RangeObject3D
              category={category.id}
              product={shown ?? null}
              {...(mm ? { thickness: mm as 6 | 8 } : {})}
              mode="drag"
              className="range-hero-object"
              label={`${shown?.name ?? category.title} — modèle 3D, glisser pour tourner`}
              poster={
                <ProductArtwork
                  category={category.id}
                  product={shown}
                  variant="hero"
                  thickness={thickness || undefined}
                />
              }
            />
            <span className="range-hero-hint mono" aria-hidden="true">
              ↻ Glisser pour tourner · {shown?.name}
            </span>
            <span className="range-hero-photo">
              <Photo
                photo={rangePhotos[category.id].main}
                ratio="4 / 3"
                contain={Boolean(rangePhotos[category.id].contain)}
                priority
              />
            </span>
          </div>
        }
      >
        <dl className="range-facts range-facts-intro">
          <div>
            <dt className="micro-label">Usage</dt>
            <dd>{category.uses.join(" · ")}</dd>
          </div>
          <div>
            <dt className="micro-label">Références</dt>
            <dd className="tabular-nums">{items.length}</dd>
          </div>
        </dl>
      </PageIntro>

      <section className="section-space container-wide" aria-labelledby="sheet-title">
        <SectionHeading
          id="sheet-title"
          eyebrow={`Fiche technique · FIG. ${category.index}`}
          title={`${category.title}\u00a0: les références.`}
          action={
            thicknesses ? (
              <div className="thickness-toggle" role="group" aria-label="Épaisseur des pavés">
                <span className="micro-label">Épaisseur</span>
                {thicknesses.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={thickness === value}
                    className={thickness === value ? "is-active" : ""}
                    onClick={() => setThickness(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            ) : undefined
          }
        />

        <ul className="reference-row" aria-label="Aperçu des références">
          {items.map((product) => (
            <li key={product.slug}>
              <a href={`#${product.slug}`} className="reference-thumb crop-marks">
                <ProductArtwork
                  category={category.id}
                  product={product}
                  thickness={thickness || undefined}
                  label={product.name}
                />
                <span className="tabular-nums">{product.name}</span>
              </a>
            </li>
          ))}
        </ul>

        <Reveal className="spec-table-wrap">
          <table className="spec-table spec-table-eng">
            <caption className="sr-only">Fiche technique de la gamme {category.title}</caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="spec-col-label">Référence</span>
                  <span className="spec-col-unit mono">Réf.</span>
                </th>
                {columns.map((column) => {
                  const unit = columnUnit(items, column.key, thickness);
                  return (
                    <th key={column.key} scope="col">
                      <span className="spec-col-label">{column.label}</span>
                      <span className="spec-col-unit mono">{unit ? `[${unit}]` : "—"}</span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {items.map((product) => (
                <tr
                  key={product.slug}
                  id={product.slug}
                  className={`${target === product.slug ? "is-target" : ""}${shown?.slug === product.slug ? " is-shown" : ""}`}
                  onPointerEnter={() => setActiveSlug(product.slug)}
                >
                  <th scope="row">
                    <button
                      type="button"
                      className="spec-row-button"
                      aria-pressed={shown?.slug === product.slug}
                      onClick={() => setActiveSlug(product.slug)}
                      onFocus={() => setActiveSlug(product.slug)}
                    >
                      <span className="spec-row-index mono" aria-hidden="true">
                        {String(items.indexOf(product) + 1).padStart(2, "0")}
                      </span>
                      {product.name}
                    </button>
                  </th>
                  {columns.map((column) => (
                    <td key={column.key} className="tabular-nums" data-label={column.label}>
                      {cell(product, column.key, thickness) ?? "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
        {thicknesses && (
          <p className="spec-note">
            <Info size={15} aria-hidden="true" /> Chaque format existe en {thicknesses.join(" ou ")}{" "}
            d’épaisseur.
          </p>
        )}
      </section>

      <RangeGallery categoryId={category.id} label={category.label} />

      <section className="section-space-sm range-usage" aria-labelledby="usage-title">
        <div className="container-wide range-usage-inner">
          <div>
            <Eyebrow>Mise en œuvre</Eyebrow>
            <h2 id="usage-title">Bien utiliser la gamme.</h2>
            <a href={site.catalogue} className="text-link" download>
              <FileDown size={16} aria-hidden="true" /> Catalogue (PDF)
            </a>
          </div>
          <ol className="usage-notes">
            {category.usageNotes.map((note, i) => (
              <li key={note}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <p>{note}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-space container-wide" aria-labelledby="others-title">
        <SectionHeading
          id="others-title"
          eyebrow="Autres gammes"
          title="Découvrir le reste de notre production."
        />
        <ul className="other-ranges">
          {others.map((other) => (
            <li key={other.id}>
              <Link
                to="/production/$categorie"
                params={{ categorie: other.id }}
                className="other-range crop-marks"
              >
                <span className="other-range-art">
                  <ProductArtwork category={other.id} label={other.title} />
                </span>
                <span className="mono">{other.index}</span>
                <strong>{other.title}</strong>
                <span className="other-range-use">{other.application}</span>
                <ArrowUpRight size={18} aria-hidden="true" className="other-range-arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand
        title={
          <>
            Un projet avec nos {category.label.toLowerCase()}
            {"\u00a0"}?{" "}
            <span className="swoosh-word swoosh-on-blue">
              Parlons-en.
              <Swoosh />
            </span>
          </>
        }
        search={{ gamme: category.id }}
      />
    </>
  );
}

/** Real photos of the range (product shots + showroom), from the gallery data. */
function RangeGallery({ categoryId, label }: { categoryId: string; label: string }) {
  const items = galleryItems.filter((item) => item.category === categoryId && item.imagePath);
  if (items.length === 0) return null;
  return (
    <section
      className="section-space-sm container-wide range-gallery"
      aria-labelledby="range-gallery-title"
    >
      <SectionHeading
        id="range-gallery-title"
        eyebrow="En images"
        title={`${label} : nos produits, sur notre site.`}
        action={
          <Link to="/galerie" className="text-link">
            Toute la galerie <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        }
      />
      <div className="range-strip" tabIndex={0} role="region" aria-label={`${label} en images`}>
        {items.map((item, i) => (
          <Reveal key={item.id} delay={i * 0.07} className="range-gallery-tile range-strip-tile">
            <figure>
              <span className="range-gallery-media">
                <img
                  src={item.imagePath}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: item.position ?? "50% 50%" }}
                  className={item.id === "bordure" ? "is-contain" : ""}
                />
              </span>
              <figcaption>
                <span className="fig mono">FIG. {String(i + 1).padStart(2, "0")}</span>
                <strong>{item.title}</strong>
                <span>{item.caption}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
