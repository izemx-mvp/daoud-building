import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { getDevisLinks, getPrefill, submitDevis } from "@/lib/devis";
import { productCategories, products } from "@/data/products";

const makeRouter = () => createRouter({ routeTree, context: { queryClient: new QueryClient() } });

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  const router = makeRouter();
  const leaf = (path: string) => router.matchRoutes(path).at(-1)?.routeId;

  it.each([
    ["/", "/"],
    ["/entreprise", "/entreprise"],
    ["/activites", "/activites"],
    ["/production", "/production/"],
    ["/production/agglos", "/production/$categorie"],
    ["/galerie", "/galerie"],
    ["/contact", "/contact"],
  ])("matches %s", (path, routeId) => {
    expect(leaf(path)).toBe(routeId);
  });

  it("has a range page for every category", () => {
    for (const category of productCategories) {
      expect(leaf(`/production/${category.id}`)).toBe("/production/$categorie");
    }
  });

  it("keeps the former /produits URLs as redirect routes", () => {
    expect(leaf("/produits")).toBe("/produits/");
    expect(leaf("/produits/paves")).toBe("/produits/$categorie/");
    expect(leaf("/produits/paves/pave-uni")).toBe("/produits/$categorie/$slug");
  });

  it("does not fall back to the root for known pages", () => {
    expect(leaf("/activites")).not.toBe(rootRouteId);
  });

  it("redirects a former product page to its row in the range sheet", async () => {
    const r = makeRouter();
    await r
      .navigate({
        to: "/produits/$categorie/$slug",
        params: { categorie: "paves", slug: "pave-uni" },
      })
      .catch(() => {});
    await r.load().catch(() => {});
    expect(r.state.location.pathname).toBe("/production/paves");
    expect(r.state.location.hash).toBe("pave-uni");
  });
});

describe("Project request", () => {
  const request = {
    profile: "Entreprise BTP",
    subject: "Préfabriqué béton",
    city: "Agadir",
    name: "Test",
    phone: "+212 600 000 000",
    message: "Besoin d’agglos pour un chantier.",
  } as const;

  it("builds a WhatsApp and an e-mail link without any network call", () => {
    const links = getDevisLinks(request);
    expect(links.whatsapp).toMatch(/^https:\/\/wa\.me\/212623565555\?text=/);
    expect(links.email).toMatch(/^mailto:contact@daoudbuilding\.com\?subject=/);
    expect(submitDevis(request)).toContain("Ville du projet : Agadir");
  });

  it("prefills the message from ?produit or ?gamme", () => {
    const product = products[0]!;
    expect(getPrefill({ produit: product.slug }).message).toContain(product.name);
    expect(getPrefill({ gamme: "hourdis" }).message).toContain("Hourdis béton");
    expect(getPrefill({ objet: "Produit sur mesure" }).subject).toBe("Produit sur mesure");
  });
});
