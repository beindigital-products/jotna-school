import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { GET as llms } from "@/app/llms.txt/route";
import { FAQ_ITEMS } from "@/components/landing/faq-items";
import { PRICE_LABEL } from "@/components/landing/offer";
import { StructuredData } from "@/components/seo/structured-data";
import { PRIVATE_PATHS } from "@/lib/seo/site";

/**
 * Le référencement IA tient à quatre fichiers. Ces tests cassent si l'un
 * ferme la vitrine aux robots des IA, ouvre un espace privé, ou si les
 * données structurées et `/llms.txt` divergent de la page.
 */
describe("référencement de la vitrine", () => {
  it("ouvre la vitrine aux robots des IA et ferme les espaces privés", () => {
    const rules = [robots().rules].flat();
    const ai = rules.find((r) => [r.userAgent].flat().includes("GPTBot"));
    expect(ai?.allow).toBe("/");
    for (const bot of ["OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
      expect([ai?.userAgent].flat()).toContain(bot);
    }
    for (const rule of rules) {
      expect(rule.disallow).toEqual(PRIVATE_PATHS);
      expect([rule.disallow].flat()).not.toContain("/");
    }
  });

  it("ne liste dans le sitemap aucune page privée", () => {
    for (const { url } of sitemap()) {
      for (const path of PRIVATE_PATHS) expect(url).not.toContain(path);
    }
  });

  it("reprend mot pour mot les questions de la page dans le JSON-LD", () => {
    const html = renderToStaticMarkup(StructuredData());
    const json = JSON.parse(html.replace(/^<script[^>]*>|<\/script>$/g, ""));
    const faq = json["@graph"].find((n: { "@type": string }) => n["@type"] === "FAQPage");
    expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(FAQ_ITEMS.map((i) => i.q));
    const app = json["@graph"].find((n: { "@type": string }) => n["@type"] === "WebApplication");
    expect(app.offers.price).toBe(7000);
    expect(app.offers.priceCurrency).toBe("XOF");
    // Avant le lancement, personne ne peut acheter : pas de « en stock ».
    expect(app.offers.availability).toBeUndefined();
  });

  it("dit le prix et chaque question dans /llms.txt", async () => {
    const text = await llms().text();
    expect(text).toContain(PRICE_LABEL);
    for (const item of FAQ_ITEMS) expect(text).toContain(item.q);
  });
});
