/**
 * Company content. Only facts supplied by Daoud Building are stated here; the rest is
 * general, descriptive copy. Do not add figures, clients, certifications or brands.
 */

export const activities = [
  {
    id: "distribution",
    index: "01",
    title: "Distribution de matériaux de construction",
    short: "Distribution",
    summary:
      "Depuis 2014, nous distribuons des matériaux de construction locaux et importés pour les professionnels et les particuliers qui bâtissent dans la région.",
    forClient: [
      "Un interlocuteur unique pour plusieurs besoins de votre chantier",
      "Des matériaux locaux et importés, sélectionnés pour la construction",
      "Une équipe disponible pour préparer votre demande",
    ],
    cta: "Parler de vos besoins en matériaux",
    subject: "Matériaux de construction",
  },
  {
    id: "fabrication",
    index: "02",
    title: "Fabrication de préfabriqué béton",
    short: "Fabrication",
    summary:
      "Notre unité industrielle de nouvelle génération, à Sidi Bibi, produit des éléments préfabriqués en béton\u00a0: agglos, hourdis, bordures et pavés.",
    forClient: [
      "Des produits fabriqués au plus près des chantiers du Souss",
      "Quatre gammes documentées par des fiches techniques",
      "Une production pensée pour la régularité et la qualité",
    ],
    cta: "Voir notre production",
    subject: "Préfabriqué béton",
  },
  {
    id: "sur-mesure",
    index: "03",
    title: "Produits sur mesure",
    short: "Sur mesure",
    summary:
      "Lorsqu’un projet l’exige, nous réalisons des produits spéciaux, étudiés à partir de vos besoins et de vos plans.",
    forClient: [
      "Une écoute de votre projet et de ses contraintes",
      "Une proposition adaptée à votre ouvrage",
      "Un suivi de la demande jusqu’à la réalisation",
    ],
    cta: "Présenter votre projet sur mesure",
    subject: "Produit sur mesure",
  },
] as const;

export type ActivityId = (typeof activities)[number]["id"];

export const values = [
  {
    title: "Installations industrielles innovantes",
    text: "Une unité de production de nouvelle génération dédiée au préfabriqué béton.",
  },
  {
    title: "Engagement et sérieux",
    text: "Des engagements tenus, avec rigueur, à chaque demande.",
  },
  {
    title: "Produits de haute qualité",
    text: "Le juste équilibre entre qualité, prix et service.",
  },
  {
    title: "Accompagnement et service efficaces",
    text: "Une équipe disponible et attentive aux besoins de chaque client.",
  },
  {
    title: "Compétences et savoir-faire",
    text: "Une équipe formée et qualifiée, au service de vos projets.",
  },
] as const;

export const mission = [
  {
    title: "Produits haut de gamme",
    text: "Offrir des produits haut de gamme au bon rapport qualité / prix / service.",
  },
  {
    title: "Écoute des besoins clients",
    text: "Être attentifs aux besoins de nos clients pour leur apporter la bonne réponse.",
  },
  {
    title: "Disponibilité permanente",
    text: "Rester disponibles pour accompagner les chantiers et les projets.",
  },
  {
    title: "Produits spéciaux sur mesure",
    text: "Réaliser des produits spéciaux pour les projets qui le demandent.",
  },
] as const;

export const objectives = [
  "Amélioration continue de l’unité de production",
  "Adoption des dernières technologies",
  "Promotion des valeurs et de l’éthique du travail",
] as const;

export const timeline = [
  {
    period: "2014",
    title: "Le début de la distribution",
    text: "Daoud Building commence la distribution de matériaux de construction locaux et importés depuis Sidi Bibi, sur la RN1.",
  },
  {
    period: "Développement",
    title: "Une unité de nouvelle génération",
    text: "L’entreprise développe une unité industrielle de nouvelle génération dédiée au préfabriqué béton.",
  },
  {
    period: "Aujourd’hui",
    title: "Distribuer et fabriquer",
    text: "Deux métiers complémentaires\u00a0: la distribution de matériaux et la fabrication de quatre gammes de préfabriqué béton.",
  },
] as const;

export const productionSteps = [
  {
    id: "moulage",
    title: "Moulage",
    text: "Le béton est dosé puis réparti dans les moules qui donnent à chaque produit sa forme et ses dimensions.",
  },
  {
    id: "vibrocompactage",
    title: "Vibrocompactage",
    text: "Vibration et compression densifient le béton pour obtenir des éléments compacts et réguliers.",
  },
  {
    id: "sechage",
    title: "Séchage",
    text: "Les produits démoulés sèchent dans des conditions maîtrisées pour gagner en résistance.",
  },
  {
    id: "palettisation",
    title: "Palettisation",
    text: "Les produits sont regroupés et palettisés, prêts à rejoindre les chantiers.",
  },
] as const;

export const workSteps = [
  {
    title: "Écoute du besoin",
    text: "Vous nous présentez votre projet, votre chantier et vos contraintes.",
  },
  {
    title: "Proposition adaptée",
    text: "Nous vous orientons vers les matériaux et produits qui conviennent à votre ouvrage.",
  },
  {
    title: "Préparation / fabrication",
    text: "Votre demande est préparée, ou fabriquée lorsqu’il s’agit de préfabriqué ou de sur-mesure.",
  },
  {
    title: "Suivi et disponibilité",
    text: "Notre équipe reste joignable pour suivre votre demande jusqu’au bout.",
  },
] as const;

export const profiles = [
  {
    id: "btp",
    title: "Entreprises du BTP",
    text: "Entrepreneurs et entreprises de construction qui ont besoin d’un fournisseur disponible.",
  },
  {
    id: "promoteur",
    title: "Promoteurs",
    text: "Des projets immobiliers qui demandent des produits réguliers et un interlocuteur fiable.",
  },
  {
    id: "revendeur",
    title: "Revendeurs",
    text: "Des matériaux et des produits préfabriqués pour compléter votre offre.",
  },
  {
    id: "particulier",
    title: "Particuliers",
    text: "Vous construisez votre maison\u00a0? Nous vous orientons vers les bons produits.",
  },
] as const;

export const faq = [
  {
    question: "Que fait Daoud Building\u00a0?",
    answer:
      "Daoud Building est une entreprise de matériaux de construction installée à Sidi Bibi, sur la RN1 (Chtouka – Aït Baha), près d’Agadir. Depuis 2014, elle distribue des matériaux de construction locaux et importés, et elle développe une unité industrielle de nouvelle génération dédiée au préfabriqué béton.",
  },
  {
    question: "Quelle différence entre distribution et fabrication\u00a0?",
    answer:
      "La distribution concerne les matériaux de construction locaux et importés que nous mettons à disposition de nos clients. La fabrication concerne les produits préfabriqués en béton réalisés dans notre unité\u00a0: agglos, hourdis, bordures et pavés.",
  },
  {
    question: "Réalisez-vous des produits sur mesure\u00a0?",
    answer:
      "Oui. Daoud Building réalise des produits spéciaux pour des projets sur mesure. Décrivez votre besoin dans le formulaire ou par WhatsApp, notre équipe reviendra vers vous.",
  },
  {
    question: "Comment obtenir un devis\u00a0?",
    answer:
      "Remplissez le formulaire « Parlons de votre projet »\u00a0: votre message est préparé et vous l’envoyez via WhatsApp ou par e-mail. Vous pouvez aussi nous appeler directement.",
  },
  {
    question: "Où trouver vos fiches techniques et votre catalogue\u00a0?",
    answer:
      "Chaque gamme dispose d’une fiche technique dans la rubrique « Notre production ». Le catalogue est également disponible en téléchargement au format PDF.",
  },
] as const;
