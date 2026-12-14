import { afterEach, describe, expect, it } from "vitest";

import { readConsent, writeConsent } from "@/lib/analytics/consent";
import { isPublicPath } from "@/lib/analytics/posthog";

describe("isPublicPath : la mesure ne tourne que sur la vitrine", () => {
  it("accepte l'accueil et les pages légales", () => {
    for (const path of ["/", "", "/legal/cookies/", "/legal/cgu"]) {
      expect(isPublicPath(path), path).toBe(true);
    }
  });

  it("refuse l'espace élève, les espaces adultes et la connexion", () => {
    for (const path of [
      "/student/home/",
      "/parent/",
      "/teacher/class/",
      "/school/",
      "/admin/invitations/",
      "/login/",
      "/register/",
      "/post-auth/",
      "/classe/",
      "/legalese/",
    ]) {
      expect(isPublicPath(path), path).toBe(false);
    }
  });
});

describe("le choix du visiteur", () => {
  afterEach(() => window.localStorage.clear());

  it("ne suppose jamais un accord", () => {
    expect(readConsent()).toBeNull();
    window.localStorage.setItem("jotna-mesure-audience", "{abîmé");
    expect(readConsent()).toBeNull();
  });

  it("garde le choix six mois, puis redemande", () => {
    const now = Date.UTC(2026, 11, 14);
    writeConsent("granted", now);
    expect(readConsent(now + 1000)).toBe("granted");
    expect(readConsent(now + 1000 * 60 * 60 * 24 * 200)).toBeNull();
    writeConsent("denied", now);
    expect(readConsent(now)).toBe("denied");
  });
});
