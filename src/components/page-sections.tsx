import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export function PageIntro({
  eyebrow,
  title,
  description,
  index,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  index?: string;
}) {
  return (
    <header className="page-intro container-wide">
      <div className="page-intro-copy">
        <p className="eyebrow"><span className="eyebrow-mark" />{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="page-intro-description">{description}</p>}
      </div>
      {index && <span className="page-intro-index" aria-hidden="true">{index}</span>}
      <span className="orbit-mark" aria-hidden="true" />
    </header>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  inverse = false,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  inverse?: boolean;
  action?: ReactNode;
}) {
  return (
    <div className={`section-heading${inverse ? " section-heading-inverse" : ""}`}>
      <div className="section-heading-copy">
        <p className="eyebrow"><span className="eyebrow-mark" />{eyebrow}</p>
        <h2>{title}</h2>
        {description && <p className="section-description">{description}</p>}
      </div>
      {action && <div className="section-heading-action">{action}</div>}
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="text-link" href={href}>
      {children} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}