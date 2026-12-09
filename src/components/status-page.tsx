import type { ReactNode } from "react";

import { BlockStack, STACK_BLOCKS, TONES } from "@/components/brand/block-stack";
import { Eyebrow } from "@/components/brand/block-stack";
import { MissingWall3D } from "@/components/three/lazy";

/**
 * Branded status screen (404 / error): a concrete wall with one block missing, the loose block
 * wobbling beside it (3D, lazy-loaded; the 2D logo stack is its poster and fallback).
 */
export function StatusPage({
  code,
  title,
  text,
  actions,
}: {
  code: string;
  title: string;
  text: string;
  actions: ReactNode;
}) {
  const missing = 1;
  const block = STACK_BLOCKS[missing]!;
  return (
    <section className="status-page grain blueprint-light">
      <span className="status-giant" aria-hidden="true">
        {code}
      </span>
      <div className="container-wide status-inner">
        <div className="status-art status-art-3d" aria-hidden="true">
          <MissingWall3D
            className="status-scene"
            poster={
              <span className="status-poster">
                <BlockStack variant="hero" missing={missing} className="status-stack" />
                <svg className="status-loose-block" viewBox="0 0 40 22">
                  <rect width="40" height="22" fill={TONES[block.tone]} />
                </svg>
              </span>
            }
          />
          <span className="status-code mono">ERR · {code} · bloc manquant</span>
        </div>
        <div className="status-copy">
          <Eyebrow>Erreur {code}</Eyebrow>
          <h1>{title}</h1>
          <p className="lead">{text}</p>
          <div className="status-actions">{actions}</div>
        </div>
      </div>
    </section>
  );
}
