/**
 * LES COULEURS DU MONDE DES ROBOTS, communes à la scène 3D (`scene3d.tsx`) et
 * au plateau 2D (`scene2d.tsx`) : le même terrain, le même robot, que
 * l'appareil dessine en relief ou à plat. Sans three.js, pour que le plateau
 * 2D ne le charge pas.
 */

import type { RobotModel, Theme } from "@/lib/robotics/missions";

export const THEME: Record<Theme, { a: string; b: string; around: string }> = {
  // La palette savane de l'appli (`docs/direction-jeu-exercices.md`, §1).
  // `around` est le sol autour du terrain : le sable du décor peint
  // (`StageBackdrop`, #f2c95e) pour tous les thèmes de terre, pour qu'il se
  // fonde dans le décor sans bord ; l'eau douce du fleuve à Joal. Les cases
  // gardent la couleur du lieu.
  jardin: { a: "#7cc45a", b: "#6ab04c", around: "#f2c95e" },
  marche: { a: "#f6d27a", b: "#f6c452", around: "#f2c95e" },
  fleuve: { a: "#f2d79a", b: "#e9cb86", around: "#6cc0ef" },
  champs: { a: "#c07a3e", b: "#a5602c", around: "#f2c95e" },
  // La ville : le goudron des rues et le trottoir clair.
  ville: { a: "#8d96a3", b: "#7c8591", around: "#f2c95e" },
  // Le centre de tri : le béton clair, sur le sable du camp.
  tri: { a: "#d9d4c7", b: "#cbc5b6", around: "#f2c95e" },
};

export const BODY: Record<RobotModel, { main: string; light: string }> = {
  rover: { main: "#3fa7a3", light: "#5cc7c0" },
  chariot: { main: "#e58a2b", light: "#f4a64a" },
  pirogue: { main: "#d9473b", light: "#f2c230" },
  arroseur: { main: "#3d8fd6", light: "#62aee8" },
  pompier: { main: "#d63a2f", light: "#f2c230" },
  trieur: { main: "#2e9b5f", light: "#7fd39a" },
};

export const TILE_COLOR: Record<string, string> = { r: "#e74c3c", y: "#f6c452", v: "#4caf50", k: "#2b2f36" };
