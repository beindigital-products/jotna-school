"use client";

/**
 * LA PEINTURE DE LA SCÈNE 3D — des aplats, comme les dessins du Monde de Pio.
 *
 * Le rendu « plastique » de `meshStandardMaterial` (reflets, dégradés doux)
 * faisait de la scène robotique un autre jeu que le reste de l'appli (revue
 * DA du 13 décembre 2026, choix du propriétaire du 14 : « 3D repeinte à notre
 * DA »). Ici, chaque objet est peint en TROIS TONS (ombre, milieu, lumière),
 * comme une illustration : `meshToonMaterial` et une petite rampe de trois
 * pixels, fabriquée une fois en mémoire. Aucune texture à télécharger, et un
 * calcul de lumière plus simple que celui du matériau standard.
 *
 * `Paint` prend les mêmes réglages que l'ancien matériau dont la scène se
 * sert (couleur, émission, transparence, côtés) ; la rugosité et le métal
 * n'ont plus de sens en aplat et sont ignorés.
 */

import { forwardRef, useContext, createContext } from "react";
import * as THREE from "three";

let ramp: THREE.DataTexture | null = null;

/** La rampe des trois tons : ombre, milieu, lumière (créée une seule fois). */
export function toonRamp(): THREE.DataTexture {
  if (ramp) return ramp;
  const data = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
  ramp = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  return ramp;
}

type PaintProps = {
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  side?: THREE.Side;
  depthWrite?: boolean;
  /** Ignorés : un aplat n'a ni rugosité ni métal. */
  roughness?: number;
  metalness?: number;
  flatShading?: boolean;
  wireframe?: boolean;
};

export const Paint = forwardRef<THREE.MeshToonMaterial, PaintProps>(function Paint(
  { roughness: _roughness, metalness: _metalness, flatShading: _flat, ...rest },
  ref,
) {
  return <meshToonMaterial ref={ref} gradientMap={toonRamp()} {...rest} />;
});

/**
 * Le mouvement réduit dans la scène : l'enfant (ou son appareil) a demandé
 * moins de mouvement. Plus de plateau qui tourne, d'étoile qui pivote ni de
 * pastille qui respire ; le robot et la caméra se posent d'un coup au lieu de
 * glisser.
 */
export const StillScene = createContext(false);

export function useStillScene(): boolean {
  return useContext(StillScene);
}

const fades = new Map<string, THREE.CanvasTexture>();

/**
 * Le sol autour du terrain : la couleur du thème au centre, qui s'efface
 * vers le bord. Derrière la toile, le décor peint du camp (ciel, collines,
 * acacias : `StageBackdrop`) prend le relais : le terrain est posé DANS le
 * Monde de Pio, pas sur un fond uni. Un dégradé dessiné une fois dans un
 * petit canevas (128 px), gardé par couleur.
 */
export function fadeGround(color: string): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const cached = fades.get(color);
  if (cached) return cached;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const c = new THREE.Color(color);
  const rgb = `${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}`;
  gradient.addColorStop(0, `rgba(${rgb}, 1)`);
  gradient.addColorStop(0.45, `rgba(${rgb}, 1)`);
  gradient.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  fades.set(color, texture);
  return texture;
}
