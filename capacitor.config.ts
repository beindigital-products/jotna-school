import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.jotna.school",
  appName: "Jotna School",
  // Sortie de `next build` avec output: "export".
  webDir: "out",
  // ESSAI CONTRE UN CONVEX LOCAL (jamais en production) : `CAP_LOCAL_BACKEND=1
  // pnpm android:sync`. La page est servie en `http://localhost` et le trafic
  // non chiffré est permis, sinon la WebView bloque `ws://127.0.0.1` (contenu
  // mixte depuis `https://localhost`). Sans la variable, rien ne change.
  ...(process.env.CAP_LOCAL_BACKEND === "1" ? { server: { androidScheme: "http", cleartext: true } } : {}),
};

export default config;
