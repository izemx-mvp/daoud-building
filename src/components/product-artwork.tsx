import type { ProductCategory } from "@/data/products";

const artworkLabels: Record<ProductCategory, string> = {
  agglos: "Bloc agglo en béton",
  hourdis: "Hourdis en béton",
  bordures: "Bordure en béton",
  paves: "Pavés en béton",
};

export function ProductArtwork({
  category,
  className,
  label,
  compact = false,
}: {
  category: ProductCategory;
  className?: string;
  label?: string;
  compact?: boolean;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 360 250"
      role="img"
      aria-label={label ?? artworkLabels[category]}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M38 211H322" className="artwork-ground" />
      <path d="M69 213H291" className="artwork-ground-light" />
      {category === "agglos" && <AggloArt compact={compact} />}
      {category === "hourdis" && <HourdisArt compact={compact} />}
      {category === "bordures" && <BordureArt compact={compact} />}
      {category === "paves" && <PaveArt compact={compact} />}
      {!compact && <DimensionLines category={category} />}
      <path d="M269 199V219M263 199H275M263 219H275" className="artwork-measure" />
      <text x="282" y="212" className="artwork-measure-label">
        cm
      </text>
    </svg>
  );
}

function AggloArt({ compact }: { compact: boolean }) {
  return (
    <g className="artwork-object">
      <path d="M75 91 188 42 288 94 174 145Z" className="artwork-top" />
      <path d="M75 91 174 145V198L75 144Z" className="artwork-side" />
      <path d="m174 145 114-51v54l-114 50Z" className="artwork-front" />
      <path d="m107 83 32-14 40 21-33 15Z" className="artwork-hole" />
      <path d="m179 52 33-14 39 21-33 15Z" className="artwork-hole" />
      <path d="m119 84 21-9 24 13-21 9Z" className="artwork-hole-inner" />
      <path d="m192 53 21-9 23 12-21 10Z" className="artwork-hole-inner" />
      {!compact && <path d="m181 158 94-42" className="artwork-face-line" />}
    </g>
  );
}

function HourdisArt({ compact }: { compact: boolean }) {
  return (
    <g className="artwork-object">
      <path d="m78 85 115-47 91 48-114 51Z" className="artwork-top" />
      <path d="M78 85v54l92 50v-52Z" className="artwork-side" />
      <path d="m170 137 114-51v52l-114 51Z" className="artwork-front" />
      <path d="m105 83 35-14 42 22-35 15Z" className="artwork-hole" />
      <path d="m178 53 35-14 42 22-35 15Z" className="artwork-hole" />
      <path d="m118 82 22-9 25 13-22 9Z" className="artwork-hole-inner" />
      <path d="m191 52 22-9 25 13-22 9Z" className="artwork-hole-inner" />
      {!compact && <path d="m171 144 106-47" className="artwork-face-line" />}
    </g>
  );
}

function BordureArt({ compact }: { compact: boolean }) {
  return (
    <g className="artwork-object">
      <path d="m67 137 177-68 54 28-178 70Z" className="artwork-top" />
      <path d="m67 137 53 30v28l-53-30Z" className="artwork-side" />
      <path d="m120 167 178-70v28l-178 70Z" className="artwork-front" />
      <path d="m86 138 19-8 28 16-19 8Z" className="artwork-edge" />
      <path d="m144 116 21-8 28 16-21 8Z" className="artwork-edge" />
      {!compact && <path d="m124 177 165-65" className="artwork-face-line" />}
    </g>
  );
}

function PaveArt({ compact }: { compact: boolean }) {
  return (
    <g className="artwork-object">
      <path d="m71 153 126-75 95 39-129 76Z" className="artwork-top" />
      <path d="m71 153 92 40v21l-92-40Z" className="artwork-side" />
      <path d="m163 193 129-76v21l-129 76Z" className="artwork-front" />
      <path d="m107 132 42-25 34 15-42 26Z" className="artwork-pave-one" />
      <path d="m161 100 29-17 33 14-29 18Z" className="artwork-pave-two" />
      <path d="m151 151 43-26 34 15-43 26Z" className="artwork-pave-two" />
      <path d="m205 119 42-25 33 14-42 26Z" className="artwork-pave-one" />
      {!compact && <path d="m82 155 79 35m12-89 95 39" className="artwork-face-line" />}
    </g>
  );
}

function DimensionLines({ category }: { category: ProductCategory }) {
  const long = category === "bordures";
  return (
    <g aria-hidden="true">
      <path d={long ? "M75 65V45H235" : "M78 63V42H192"} className="artwork-dimension" />
      <path d={long ? "M75 41v8m0-4h7M235 41v8m0-4h-7" : "M78 38v8m0-4h7M192 38v8m0-4h-7"} className="artwork-measure" />
      <text x={long ? 131 : 117} y="34" className="artwork-measure-label">
        format
      </text>
    </g>
  );
}