import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";

import type { Product, ProductCategory } from "@/data/products";

/*
 * Client-only, lazy entry points for the WebGL scenes. The three.js code is one shared chunk
 * (./scenes.tsx), requested only after hydration and only when WebGL is available. Until the
 * first frame is drawn, the SVG composition passed as `poster` is shown (it is also what
 * server rendering, no-WebGL browsers and crawlers get).
 */

const loadScenes = () => import("@/components/three/scenes");
const HeroScene = lazy(() => loadScenes().then((m) => ({ default: m.HeroScene })));
const RangeObjectScene = lazy(() => loadScenes().then((m) => ({ default: m.RangeObjectScene })));
const MissingWallScene = lazy(() => loadScenes().then((m) => ({ default: m.MissingWallScene })));

type Capabilities = { ready: boolean; webgl: boolean; reduced: boolean; lite: boolean };

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

let webglSupport: boolean | null = null;

export function useSceneCapabilities(): Capabilities {
  const [caps, setCaps] = useState<Capabilities>({
    ready: false,
    webgl: false,
    reduced: false,
    lite: false,
  });
  useEffect(() => {
    webglSupport ??= detectWebGL();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setCaps({
        ready: true,
        webgl: webglSupport ?? false,
        reduced: media.matches,
        lite: window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4,
      });
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return caps;
}

/** True while the element is near the viewport and the tab is visible. */
export function useActive(ref: RefObject<HTMLElement | null>, rootMargin = "160px") {
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      {
        rootMargin,
      },
    );
    observer.observe(el);
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref, rootMargin]);
  return inView && visible;
}

/** Becomes true the first time `active` is true: canvases are created only once seen. */
function useArmed(active: boolean) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (active) setArmed(true);
  }, [active]);
  return armed;
}

function useFirstFrame() {
  const [shown, setShown] = useState(false);
  const onReady = () => {
    // Wait two frames so the canvas has painted before the poster fades out.
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
  };
  return [shown, onReady] as const;
}

function SceneFrame({
  className,
  poster,
  shown,
  label,
  children,
  frameRef,
  ...rest
}: {
  className?: string | undefined;
  poster: ReactNode;
  shown: boolean;
  label?: string | undefined;
  children: ReactNode;
  frameRef: RefObject<HTMLDivElement | null>;
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      ref={frameRef}
      className={`scene3d ${shown ? "is-live" : ""} ${className ?? ""}`}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      {...rest}
    >
      <div className="scene3d-poster">{poster}</div>
      <div className="scene3d-canvas">{children}</div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export function HeroBlocks3D({
  poster,
  scrollTarget,
  className,
}: {
  poster: ReactNode;
  scrollTarget: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const caps = useSceneCapabilities();
  const ref = useRef<HTMLDivElement>(null);
  const active = useActive(ref, "0px");
  const armed = useArmed(active);
  const [shown, onReady] = useFirstFrame();
  return (
    <SceneFrame frameRef={ref} className={className} poster={poster} shown={shown}>
      {caps.ready && caps.webgl && armed && (
        <Suspense fallback={null}>
          <HeroScene
            reduced={caps.reduced}
            lite={caps.lite}
            active={active}
            scrollTarget={scrollTarget.current}
            onReady={onReady}
          />
        </Suspense>
      )}
    </SceneFrame>
  );
}

export function RangeObject3D({
  category,
  product,
  thickness,
  mode = "hover",
  hovered,
  poster,
  className,
  label,
}: {
  category: ProductCategory;
  product?: Pick<Product, "slug" | "dimensions" | "height"> | null;
  thickness?: 6 | 8;
  mode?: "hover" | "drag";
  /** Controlled hover (e.g. the whole card); otherwise the frame's own hover. */
  hovered?: boolean;
  poster: ReactNode;
  className?: string;
  label?: string;
}) {
  const caps = useSceneCapabilities();
  const ref = useRef<HTMLDivElement>(null);
  const active = useActive(ref);
  const armed = useArmed(active);
  const [shown, onReady] = useFirstFrame();
  const [ownHover, setOwnHover] = useState(false);
  return (
    <SceneFrame
      frameRef={ref}
      className={`${className ?? ""} ${mode === "drag" ? "scene3d-drag" : ""}`}
      poster={poster}
      shown={shown}
      label={label}
      onPointerEnter={() => setOwnHover(true)}
      onPointerLeave={() => setOwnHover(false)}
    >
      {caps.ready && caps.webgl && armed && (
        <Suspense fallback={null}>
          <RangeObjectScene
            category={category}
            product={product ?? null}
            mode={mode}
            hovered={hovered ?? ownHover}
            reduced={caps.reduced}
            active={active}
            onReady={onReady}
            {...(thickness ? { thickness } : {})}
          />
        </Suspense>
      )}
    </SceneFrame>
  );
}

export function MissingWall3D({ poster, className }: { poster: ReactNode; className?: string }) {
  const caps = useSceneCapabilities();
  const ref = useRef<HTMLDivElement>(null);
  const active = useActive(ref);
  const armed = useArmed(active);
  const [shown, onReady] = useFirstFrame();
  return (
    <SceneFrame frameRef={ref} className={className} poster={poster} shown={shown}>
      {caps.ready && caps.webgl && armed && (
        <Suspense fallback={null}>
          <MissingWallScene reduced={caps.reduced} active={active} onReady={onReady} />
        </Suspense>
      )}
    </SceneFrame>
  );
}
