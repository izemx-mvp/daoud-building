import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Building2, Check, HardHat, House, Store } from "lucide-react";

import { ActivityArt } from "@/components/activity-art";
import { SwooshWord } from "@/components/brand/swoosh";
import { Fig, MaskLines, ParallaxFrame, SectionCounter } from "@/components/fx";
import { CtaBand, PageIntro } from "@/components/page-sections";
import { Reveal } from "@/components/reveal";
import { activities, profiles, workSteps } from "@/data/company";
import { activityPhotos, photos } from "@/data/photos";
import { Photo } from "@/components/photo";

export const Route = createFileRoute("/activites")({
  head: () => ({
    meta: [
      { title: "Nos activités — Daoud Building" },
      {
        name: "description",
        content:
          "Distribution de matériaux de construction, fabrication de préfabriqué béton et produits sur mesure à Sidi Bibi.",
      },
    ],
  }),
  component: ActivitiesPage,
});

const PROFILE_ICONS = {
  btp: HardHat,
  promoteur: Building2,
  revendeur: Store,
  particulier: House,
} as const;

function WorkStepper() {
  return (
    <ol className="stepper">
      <motion.span
        className="stepper-line"
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }}
      />
      {workSteps.map((step, i) => (
        <motion.li
          key={step.title}
          className="stepper-step"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.25 + i * 0.25 }}
        >
          <span className="stepper-node tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </motion.li>
      ))}
    </ol>
  );
}

function ActivitiesPage() {
  return (
    <>
      <PageIntro
        photo={photos.stock}
        eyebrow="Nos activités"
        index="02"
        crumbs={[{ label: "Nos activités" }]}
        title={
          <>
            Distribuer et <SwooshWord>fabriquer</SwooshWord>, pour vos chantiers.
          </>
        }
        description="Deux métiers complémentaires, et des produits sur mesure quand un projet l’exige, réunis sous un même engagement : Disponibilité · Service · Qualité."
      >
        <ul className="intro-anchors">
          {activities.map((activity) => (
            <li key={activity.id}>
              <a href={`#${activity.id}`}>
                <span className="mono">{activity.index}</span> {activity.short}
              </a>
            </li>
          ))}
        </ul>
      </PageIntro>

      {activities.map((activity, i) => (
        <section
          key={activity.id}
          id={activity.id}
          className={`achap grain grain-dark${i % 2 ? " is-reversed" : ""}`}
          aria-labelledby={`${activity.id}-title`}
        >
          <div className="achap-bg" aria-hidden="true">
            <ParallaxFrame amount={10} className="achap-photo">
              <Photo photo={activityPhotos[activity.id]} tint="grade" alt="" />
            </ParallaxFrame>
          </div>
          <span className="achap-index" aria-hidden="true">
            {activity.index}
          </span>
          <div className="container-wide achap-inner">
            <div className="achap-head">
              <p className="achap-label mono">
                Chapitre {activity.index} / {String(activities.length).padStart(2, "0")}
              </p>
              <h2 id={`${activity.id}-title`} className="achap-title">
                <MaskLines>
                  <span>{activity.short}</span>
                </MaskLines>
              </h2>
              <p className="achap-subtitle">{activity.title}</p>
            </div>
            <Reveal className="achap-card" delay={0.1}>
              <span className="achap-badge" aria-hidden="true">
                <ActivityArt activity={activity.id} />
              </span>
              <p className="achap-summary">{activity.summary}</p>
              <h3 className="achap-benefits-title mono">Ce que cela change pour vous</h3>
              <ul className="achap-benefits">
                {activity.forClient.map((point) => (
                  <li key={point}>
                    <Check size={17} aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
              {activity.id === "fabrication" ? (
                <Link to="/production" className="btn btn-white">
                  {activity.cta} <ArrowRight className="arrow" aria-hidden="true" />
                </Link>
              ) : (
                <Link to="/contact" search={{ objet: activity.subject }} className="btn btn-white">
                  {activity.cta} <ArrowRight className="arrow" aria-hidden="true" />
                </Link>
              )}
            </Reveal>
          </div>
          <div className="container-wide achap-strip">
            <Fig n={activity.index}>{activityPhotos[activity.id].alt}</Fig>
          </div>
        </section>
      ))}

      <section className="section-space act-method grain grain-dark" aria-labelledby="method-title">
        <div className="container-wide">
          <div className="act-head">
            <SectionCounter index={4} total={5} label="Notre façon de travailler" inverse />
            <h2 id="method-title" className="act-title act-title-inverse">
              <MaskLines>
                <span>Quatre étapes,</span>
                <span className="text-outline-inverse">un même interlocuteur.</span>
              </MaskLines>
            </h2>
            <p className="act-lead">
              Que votre besoin concerne des matériaux, du préfabriqué ou un produit spécial, la
              démarche reste simple.
            </p>
          </div>
          <WorkStepper />
        </div>
      </section>

      <section
        className="section-space container-wide act-audience"
        aria-labelledby="audience-title"
      >
        <div className="act-head">
          <SectionCounter index={5} total={5} label="Pour qui" />
          <h2 id="audience-title" className="act-title">
            <MaskLines>
              <span>Nous accompagnons</span>
              <span className="text-outline">tous les bâtisseurs.</span>
            </MaskLines>
          </h2>
          <p className="lead">
            Professionnels ou particuliers, chaque projet reçoit la même attention.
          </p>
        </div>
        <ol className="act-profiles">
          {profiles.map((profile, i) => {
            const Icon = PROFILE_ICONS[profile.id];
            return (
              <Reveal key={profile.id} delay={i * 0.05} className="act-profile">
                <span className="act-profile-num mono" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{profile.title}</h3>
                <p>{profile.text}</p>
                <Icon size={30} aria-hidden="true" className="act-profile-icon" />
              </Reveal>
            );
          })}
        </ol>
      </section>

      <CtaBand />
    </>
  );
}
