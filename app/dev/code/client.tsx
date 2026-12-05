"use client";

import dynamic from "next/dynamic";

/**
 * Le module lit sa progression dans le stockage de l'appareil : rien à rendre
 * côté serveur, et un rendu serveur différerait du premier rendu client.
 */
export const CodeDemoClient = dynamic(
  () => import("./code-demo").then((module) => module.CodeDemo),
  { ssr: false },
);
