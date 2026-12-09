import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Building2,
  HardHat,
  House,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Store,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { WhatsAppIcon } from "@/components/brand/icons";
import { SwooshWord } from "@/components/brand/swoosh";
import { ClipReveal, Fig, MaskLines, ParallaxFrame, SectionCounter } from "@/components/fx";
import { MapEmbed } from "@/components/page-sections";
import { Photo } from "@/components/photo";
import { SITE_COORDINATES } from "@/components/sections/hero";
import { Reveal } from "@/components/reveal";
import { site, telHref, whatsappHref } from "@/config/site";
import { faq } from "@/data/company";
import { PROFILES, SUBJECTS, getDevisLinks, getPrefill, type DevisRequest } from "@/lib/devis";
import { photos } from "@/data/photos";

type ContactSearch = { produit?: string; gamme?: string; objet?: string };

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch => {
    const out: ContactSearch = {};
    for (const key of ["produit", "gamme", "objet"] as const) {
      const value = search[key];
      if (typeof value === "string" && value) out[key] = value;
    }
    return out;
  },
  head: () => ({
    meta: [
      { title: "Contact et devis — Daoud Building" },
      {
        name: "description",
        content:
          "Contactez Daoud Building à Sidi Bibi pour une demande de devis en matériaux de construction et produits préfabriqués.",
      },
      { property: "og:title", content: "Contact et devis — Daoud Building" },
      {
        property: "og:description",
        content: "Parlons de votre projet de construction dans le Souss-Massa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const PROFILE_ICONS = {
  "Entreprise BTP": HardHat,
  Promoteur: Building2,
  Revendeur: Store,
  Particulier: House,
} as const;

const schema = z.object({
  profile: z.enum(PROFILES, { message: "Choisissez votre profil." }),
  subject: z.enum(SUBJECTS, { message: "Indiquez l’objet de votre demande." }),
  city: z.string().trim().min(2, "Indiquez la ville du projet."),
  name: z.string().trim().min(2, "Indiquez votre nom."),
  company: z.string().trim(),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => /^\+?[\d\s.-]+$/.test(v) && v.replace(/\D/g, "").length >= 9,
      "Indiquez un numéro de téléphone valide.",
    ),
  email: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Indiquez une adresse e-mail valide.",
    ),
  message: z
    .string()
    .trim()
    .min(10, "Décrivez votre projet en quelques mots (10 caractères minimum)."),
});

type FormValues = z.input<typeof schema>;

const STEP_FIELDS = [
  ["profile", "subject", "city"],
  ["name", "company", "phone", "email", "message"],
] as const;

function FieldError({ message, id }: { message?: string | undefined; id: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          id={id}
          className="field-error"
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** Success check drawn with small blocks. */
function BlockCheck() {
  const cells = [
    [0, 3],
    [1, 4],
    [2, 5],
    [3, 4],
    [4, 3],
    [5, 2],
    [6, 1],
    [7, 0],
  ];
  return (
    <svg viewBox="0 0 96 72" className="block-check" aria-hidden="true">
      {cells.map(([c, r], i) => (
        <motion.rect
          key={i}
          x={(c ?? 0) * 12}
          y={(r ?? 0) * 12}
          width="10"
          height="10"
          fill={
            i === cells.length - 1
              ? "var(--brand-red)"
              : i % 3 === 1
                ? "var(--brand-mid)"
                : "var(--brand-blue)"
          }
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.07, duration: 0.35, ease: [0.2, 0.9, 0.25, 1.1] }}
        />
      ))}
    </svg>
  );
}

function ProjectForm() {
  const search = Route.useSearch();
  const prefill = useMemo(() => getPrefill(search), [search]);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof getDevisLinks> | null>(null);
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      city: "",
      name: "",
      company: "",
      phone: "",
      email: "",
      message: prefill.message,
      ...(prefill.subject ? { subject: prefill.subject } : {}),
    },
  });
  const profile = watch("profile");
  const subject = watch("subject");

  const next = async () => {
    if (await trigger([...STEP_FIELDS[0]])) setStep(1);
  };

  const onSubmit = handleSubmit((values) => {
    const request: DevisRequest = {
      profile: values.profile,
      subject: values.subject,
      city: values.city.trim(),
      name: values.name.trim(),
      phone: values.phone.trim(),
      message: values.message.trim(),
      ...(values.company.trim() ? { company: values.company.trim() } : {}),
      ...(values.email.trim() ? { email: values.email.trim() } : {}),
    };
    setResult(getDevisLinks(request));
  });

  const slide = {
    initial: { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -24 },
    transition: { duration: 0.3 },
  };

  if (result) {
    return (
      <motion.div
        className="form-success"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        role="status"
      >
        <BlockCheck />
        <h3>Votre demande est prête.</h3>
        <p>
          Choisissez comment l’envoyer à notre équipe. Le message est déjà rédigé avec les
          informations saisies.
        </p>
        <pre className="form-success-preview">{result.message}</pre>
        <div className="form-success-actions">
          <a href={result.whatsapp} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
            <WhatsAppIcon /> Envoyer via WhatsApp
          </a>
          <a href={result.email} className="btn btn-outline">
            <Mail aria-hidden="true" /> Envoyer par e-mail
          </a>
        </div>
        <button
          type="button"
          className="text-link"
          onClick={() => {
            setResult(null);
            setStep(0);
            reset();
          }}
        >
          <RotateCcw size={15} aria-hidden="true" /> Nouvelle demande
        </button>
      </motion.div>
    );
  }

  return (
    <form className="project-form" onSubmit={onSubmit} noValidate>
      <div className="form-progress" aria-hidden="true">
        <motion.span
          className="form-progress-bar"
          animate={{ scaleX: step === 0 ? 0.5 : 1 }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <p className="form-step-label mono">
        Étape {step + 1} / 2 · {step === 0 ? "Votre projet" : "Vos coordonnées"}
      </p>

      <AutoHeight>
        <AnimatePresence mode="wait" initial={false}>
          {step === 0 ? (
            <motion.div key="step-0" className="form-step" {...slide}>
              <fieldset>
                <legend>Votre profil</legend>
                <div className="choice-grid">
                  {PROFILES.map((value) => {
                    const Icon = PROFILE_ICONS[value];
                    return (
                      <label
                        key={value}
                        className={`choice-card${profile === value ? " is-selected" : ""}`}
                      >
                        <input
                          type="radio"
                          value={value}
                          {...register("profile")}
                          className="sr-only"
                        />
                        <Icon size={22} aria-hidden="true" />
                        <span>{value}</span>
                      </label>
                    );
                  })}
                </div>
                <FieldError id="profile-error" message={errors.profile?.message} />
              </fieldset>

              <fieldset>
                <legend>Objet de la demande</legend>
                <div className="choice-chips">
                  {SUBJECTS.map((value) => (
                    <label
                      key={value}
                      className={`choice-chip${subject === value ? " is-selected" : ""}`}
                    >
                      <input
                        type="radio"
                        value={value}
                        {...register("subject")}
                        className="sr-only"
                      />
                      {value}
                    </label>
                  ))}
                </div>
                <FieldError id="subject-error" message={errors.subject?.message} />
              </fieldset>

              <div className="field">
                <label htmlFor="city">Ville du projet</label>
                <input
                  id="city"
                  autoComplete="address-level2"
                  placeholder="Agadir, Biougra, Sidi Bibi…"
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? "city-error" : undefined}
                  {...register("city")}
                />
                <FieldError id="city-error" message={errors.city?.message} />
              </div>

              <div className="form-actions">
                <button type="button" className="btn" onClick={next}>
                  Continuer <ArrowRight className="arrow" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div key="step-1" className="form-step" {...slide}>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="name">Nom</label>
                  <input
                    id="name"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    {...register("name")}
                  />
                  <FieldError id="name-error" message={errors.name?.message} />
                </div>
                <div className="field">
                  <label htmlFor="company">
                    Société <span className="optional">(optionnel)</span>
                  </label>
                  <input id="company" autoComplete="organization" {...register("company")} />
                </div>
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="phone">Téléphone</label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    {...register("phone")}
                  />
                  <FieldError id="phone-error" message={errors.phone?.message} />
                </div>
                <div className="field">
                  <label htmlFor="email">
                    E-mail <span className="optional">(optionnel)</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    {...register("email")}
                  />
                  <FieldError id="email-error" message={errors.email?.message} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="message">Votre projet</label>
                <textarea
                  id="message"
                  rows={5}
                  placeholder="Nature du chantier, produits ou matériaux recherchés, délais…"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? "message-error" : undefined}
                  {...register("message")}
                />
                <FieldError id="message-error" message={errors.message?.message} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={() => setStep(0)}>
                  <ArrowLeft aria-hidden="true" /> Retour
                </button>
                <button type="submit" className="btn">
                  Préparer ma demande <ArrowRight className="arrow" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </AutoHeight>
    </form>
  );
}

/** Animates its height to fit its content (form steps of different lengths). */
function AutoHeight({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");
  useEffect(() => {
    const el = inner.current;
    if (!el || !("ResizeObserver" in window)) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <motion.div
      className="auto-height"
      animate={{ height }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <div ref={inner}>{children}</div>
    </motion.div>
  );
}

function ContactPage() {
  return (
    <>
      <section className="contact2" aria-labelledby="contact-title">
        <div className="contact2-visual grain grain-dark">
          <ClipReveal from="up" trigger="load" duration={1.3} className="contact2-photo">
            <ParallaxFrame amount={6}>
              <Photo photo={photos.presentoirAgglos} tint="grade" priority alt="" />
            </ParallaxFrame>
          </ClipReveal>
          <div className="contact2-visual-inner">
            <nav aria-label="Fil d’Ariane" className="breadcrumb">
              <ol>
                <li>
                  <Link to="/">Accueil</Link>
                </li>
                <li>
                  <ChevronRight size={13} aria-hidden="true" />
                  <span aria-current="page">Contact</span>
                </li>
              </ol>
            </nav>
            <div>
              <p className="pintro-eyebrow mono">
                <span>05 / 05</span>
                <span className="pintro-rule" aria-hidden="true" />
                Contact
              </p>
              <h1 id="contact-title" className="contact2-title">
                <MaskLines trigger="load" delay={0.2}>
                  <span>Parlons de </span>
                  <span>
                    votre <SwooshWord>projet</SwooshWord>.
                  </span>
                </MaskLines>
              </h1>
              <p className="contact2-lead">
                Matériaux de construction, préfabriqué béton ou produit sur mesure : décrivez votre
                besoin, notre équipe vous répond.
              </p>
            </div>
            <div className="pintro-strip">
              <Fig n="05">{photos.presentoirAgglos.alt}</Fig>
              <span className="mono">{SITE_COORDINATES}</span>
            </div>
          </div>
        </div>

        <div className="contact2-main">
          <Reveal className="form-panel contact2-form" delay={0.05}>
            <SectionCounter index={1} total={3} label="Votre demande" />
            <h2 className="form-title">Votre demande en deux étapes.</h2>
            <p className="form-intro">
              Aucune donnée n’est enregistrée sur ce site : votre message est préparé, puis vous
              l’envoyez par WhatsApp ou par e-mail.
            </p>
            <ProjectForm />
          </Reveal>

          <div className="contact2-direct">
            <SectionCounter index={2} total={3} label="En direct" />
            <ul className="contact2-cards">
              <li>
                <a href={telHref(site.telephone)} className="contact2-card">
                  <span className="contact2-card-label mono">
                    <Phone size={16} aria-hidden="true" /> Téléphone
                  </span>
                  <strong className="tabular-nums">{site.telephone}</strong>
                  <ArrowUpRight className="contact2-card-arrow" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noreferrer"
                  className="contact2-card is-whatsapp"
                >
                  <span className="contact2-card-label mono">
                    <WhatsAppIcon size={16} /> WhatsApp
                  </span>
                  <strong className="tabular-nums">{site.whatsapp}</strong>
                  <ArrowUpRight className="contact2-card-arrow" aria-hidden="true" />
                </a>
              </li>
              {site.emails.map((email) => (
                <li key={email}>
                  <a href={`mailto:${email}`} className="contact2-card">
                    <span className="contact2-card-label mono">
                      <Mail size={16} aria-hidden="true" /> E-mail
                    </span>
                    <strong className="contact2-card-email">{email}</strong>
                    <ArrowUpRight className="contact2-card-arrow" aria-hidden="true" />
                  </a>
                </li>
              ))}
              <li>
                <div className="contact2-card is-static">
                  <span className="contact2-card-label mono">
                    <MapPin size={16} aria-hidden="true" /> Adresse
                  </span>
                  <strong className="contact2-card-address">{site.address}</strong>
                </div>
              </li>
            </ul>
            <MapEmbed className="contact-map" />
          </div>
        </div>
      </section>

      <section className="section-space container-wide faq-section" aria-labelledby="faq-title">
        <div className="act-head">
          <SectionCounter index={3} total={3} label="Questions fréquentes" />
          <h2 id="faq-title" className="act-title">
            <MaskLines>
              <span>Vous vous demandez</span>
              <span className="text-outline">peut-être…</span>
            </MaskLines>
          </h2>
        </div>
        <Accordion type="single" collapsible className="faq">
          {faq.map((item, i) => (
            <AccordionItem key={item.question} value={`q-${i}`} className="faq-item">
              <AccordionTrigger className="faq-trigger">
                <span className="mono faq-index">{String(i + 1).padStart(2, "0")}</span>
                <span className="faq-question">{item.question}</span>
              </AccordionTrigger>
              <AccordionContent className="faq-answer">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}
