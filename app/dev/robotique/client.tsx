"use client";

import dynamic from "next/dynamic";

/** Le module lit sa progression dans le stockage de l'appareil : rien à rendre côté serveur. */
export const RoboticsDemoClient = dynamic(
  () => import("@/components/robotics/robotics-module").then((module) => {
    const Demo = () => <module.RoboticsModule unlockAll />;
    return Demo;
  }),
  { ssr: false },
);
