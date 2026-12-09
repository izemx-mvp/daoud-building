import { ActivityArt } from "@/components/activity-art";
import { ProductArtwork } from "@/components/product-artwork";
import type { GalleryItem } from "@/data/gallery";
import { getProduct } from "@/data/products";

/** Visual of a gallery item: the real photo when imagePath is set, otherwise an illustration. */
export function GalleryArt({ item, annotate = false }: { item: GalleryItem; annotate?: boolean }) {
  if (item.imagePath) {
    return (
      <img
        src={item.imagePath}
        alt={item.title}
        loading="lazy"
        decoding="async"
        className="gallery-photo"
        style={{ objectPosition: item.position ?? "50% 50%" }}
      />
    );
  }
  if (item.art.kind === "activity") return <ActivityArt activity={item.art.activity} />;
  return (
    <ProductArtwork
      category={item.art.category}
      product={item.art.slug ? getProduct(item.art.slug) : undefined}
      variant={annotate ? "full" : "compact"}
      label={item.title}
    />
  );
}
