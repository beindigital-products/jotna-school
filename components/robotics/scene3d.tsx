"use client";

/**
 * LE MONDE EN 3D DES « ROBOTS DE BITOU » : le terrain de la mission, ses
 * objets, et le robot construit de ses pièces.
 *
 * Tout est fait de formes simples (boîtes, sphères, cylindres) : aucune
 * texture ni modèle à télécharger, donc rien à mettre en cache pour le hors
 * ligne, et peu de mémoire sur un téléphone modeste. Pas d'ombres calculées :
 * une ombre ronde sous le robot suffit (`docs/module-robotique.md`, §7).
 *
 * L'écran ne calcule rien : il reçoit l'état du monde après N pas
 * (`lib/robotics/playback.ts`) et fait glisser le robot vers sa nouvelle place.
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Cell, Dir, ItemKind, Part } from "@/lib/robotics/engine";
import type { RobotModel, Slot, Theme } from "@/lib/robotics/missions";
import { cellKey, type WorldState } from "@/lib/robotics/playback";
import { Cm2Parts, Machine, Waste, WASTE_CHAR } from "./scene3d-cm2";

export type CameraMode = "dessus" | "derriere" | "yeux";

export interface SceneProps {
  rows: readonly string[];
  theme: Theme;
  night?: boolean;
  model: RobotModel;
  parts: readonly Part[];
  state: WorldState;
  /** Change à chaque pas : relance les effets (choc, capteur). */
  stepKey: number;
  camera: CameraMode;
  /** L'établi : le robot seul, en grand, qui tourne doucement. */
  workbench?: boolean;
  emptySlots?: readonly Slot[];
  ghost?: readonly Cell[] | null;
  onCellTap?: (cell: Cell) => void;
  chosenCell?: Cell | null;
  /** La couleur choisie au garage pour le corps du robot (sinon celle du modèle). */
  paint?: string;
  /** La scène bouge : faux quand tout est posé, pour que le téléphone se repose (l'image ne se redessine que si un état change). */
  live?: boolean;
}

const ANGLE: Record<Dir, number> = { right: 0, up: Math.PI / 2, left: Math.PI, down: -Math.PI / 2 };

const THEME: Record<Theme, { a: string; b: string; around: string }> = {
  // La palette savane de l'appli (`docs/direction-jeu-exercices.md`, §1) : le
  // sable du camp autour, la feuille, la terre ; le ciel est celui de la page.
  jardin: { a: "#7cc45a", b: "#6ab04c", around: "#f2c95e" },
  marche: { a: "#f6d27a", b: "#f6c452", around: "#e9a83a" },
  fleuve: { a: "#f2d79a", b: "#e9cb86", around: "#3aa0e8" },
  champs: { a: "#c07a3e", b: "#a5602c", around: "#e0a63d" },
  // La ville : le goudron des rues et le trottoir clair.
  ville: { a: "#8d96a3", b: "#7c8591", around: "#e8d9b8" },
  // Le centre de tri : le béton clair et le vert du recyclage.
  tri: { a: "#d9d4c7", b: "#cbc5b6", around: "#7cc45a" },
};

const BODY: Record<RobotModel, { main: string; light: string }> = {
  rover: { main: "#3fa7a3", light: "#5cc7c0" },
  chariot: { main: "#e58a2b", light: "#f4a64a" },
  pirogue: { main: "#d9473b", light: "#f2c230" },
  arroseur: { main: "#3d8fd6", light: "#62aee8" },
  pompier: { main: "#d63a2f", light: "#f2c230" },
  trieur: { main: "#2e9b5f", light: "#7fd39a" },
};

const TILE_COLOR: Record<string, string> = { r: "#e74c3c", y: "#f6c452", v: "#4caf50", k: "#2b2f36" };

function toWorld(cell: Cell, width: number, height: number): [number, number] {
  return [cell.col - (width - 1) / 2, cell.row - (height - 1) / 2];
}

/** Rapproche un angle d'un autre par le plus court chemin. */
function lerpAngle(from: number, to: number, t: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return from + diff * t;
}

// ── Les objets du monde ──────────────────────────────────────────────────────

function Mango({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh scale={[1, 0.85, 0.85]} position={[0, 0.14, 0]}>
        <sphereGeometry args={[0.14, 16, 12]} />
        <meshStandardMaterial color="#f7a325" roughness={0.5} />
      </mesh>
      <mesh position={[0.02, 0.28, 0]} rotation={[0, 0, 0.6]}>
        <coneGeometry args={[0.04, 0.12, 6]} />
        <meshStandardMaterial color="#3f8a2f" />
      </mesh>
    </group>
  );
}

function Bucket({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.14, 0.11, 0.24, 14, 1, true]} />
        <meshStandardMaterial color="#5a8fd0" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.23, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.13, 14]} />
        <meshStandardMaterial color="#8fd0ff" transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, 0.25, 0]}>
        <torusGeometry args={[0.13, 0.012, 6, 16, Math.PI]} />
        <meshStandardMaterial color="#555" />
      </mesh>
    </group>
  );
}

function SeedBag({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh position={[0, 0.14, 0]} scale={[1, 1.1, 1]}>
        <sphereGeometry args={[0.15, 12, 10]} />
        <meshStandardMaterial color="#c49a5a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <coneGeometry args={[0.06, 0.08, 8]} />
        <meshStandardMaterial color="#a57a3e" />
      </mesh>
    </group>
  );
}

/** Le filet de pêche roulé, avec ses flotteurs orange. */
function Net({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh position={[0, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 0.42, 12]} />
        <meshStandardMaterial color="#7a8f6a" roughness={1} wireframe />
      </mesh>
      <mesh position={[0, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, 0.4, 12]} />
        <meshStandardMaterial color="#5d6f50" roughness={1} />
      </mesh>
      {[-0.14, 0, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.25, 0]}>
          <sphereGeometry args={[0.04, 8, 6]} />
          <meshStandardMaterial color="#f0a030" />
        </mesh>
      ))}
    </group>
  );
}

/** Le feu (CM1) : des flammes, ou des braises noires une fois éteint. */
function Fire({ out }: { out: boolean }) {
  if (out) {
    return (
      <mesh position={[0, 0.08, 0]} scale={[1, 0.4, 1]}>
        <dodecahedronGeometry args={[0.25, 0]} />
        <meshStandardMaterial color="#2b2f36" roughness={1} />
      </mesh>
    );
  }
  return (
    <group>
      <mesh position={[0, 0.25, 0]}>
        <coneGeometry args={[0.28, 0.55, 8]} />
        <meshStandardMaterial color="#e74c3c" emissive="#e74c3c" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.05, 0.3, 0.04]}>
        <coneGeometry args={[0.17, 0.45, 8]} />
        <meshStandardMaterial color="#f39c12" emissive="#f39c12" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-0.04, 0.26, -0.03]}>
        <coneGeometry args={[0.09, 0.3, 6]} />
        <meshStandardMaterial color="#ffd34d" emissive="#ffd34d" emissiveIntensity={1.2} />
      </mesh>
      <pointLight color="#ff9a3d" intensity={1.5} distance={2} decay={1.6} position={[0, 0.4, 0]} />
    </group>
  );
}

/** La rampe (CM1) : un plan incliné qu'il faut monter avec un engrenage fort. */
function Ramp() {
  return (
    <mesh position={[0, 0.12, 0]} rotation={[0, 0, 0.42]}>
      <boxGeometry args={[0.95, 0.06, 0.9]} />
      <meshStandardMaterial color="#b98a4e" roughness={0.9} />
    </mesh>
  );
}

function Item({ kind, scale = 1 }: { kind: ItemKind; scale?: number }) {
  if (kind === "mangue") return <Mango scale={scale} />;
  if (kind === "seau") return <Bucket scale={scale} />;
  if (kind === "filet") return <Net scale={scale} />;
  return <SeedBag scale={scale} />;
}

function Stone() {
  return (
    <mesh position={[0, 0.2, 0]} scale={[1.1, 0.75, 1]}>
      <dodecahedronGeometry args={[0.3, 0]} />
      <meshStandardMaterial color="#9a9488" roughness={1} flatShading />
    </mesh>
  );
}

function Tree({ big = false }: { big?: boolean }) {
  const s = big ? 1.6 : 1;
  return (
    <group scale={s}>
      {/* Un acacia, comme ceux du camp : un tronc qui penche, une couronne plate. */}
      <mesh position={[0.03, 0.3, 0]} rotation={[0, 0, -0.12]}>
        <cylinderGeometry args={[0.05, 0.08, 0.6, 7]} />
        <meshStandardMaterial color="#7a4a23" flatShading />
      </mesh>
      <mesh position={[0.08, 0.64, 0]} scale={[1, 0.28, 1]}>
        <sphereGeometry args={[0.42, 10, 6]} />
        <meshStandardMaterial color="#3f8a2f" flatShading />
      </mesh>
      <mesh position={[-0.06, 0.72, 0.05]} scale={[1, 0.3, 1]}>
        <sphereGeometry args={[0.28, 9, 6]} />
        <meshStandardMaterial color="#4c9a3b" flatShading />
      </mesh>
    </group>
  );
}

function Donkey() {
  return (
    <group rotation={[0, Math.PI, 0]}>
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[0.5, 0.24, 0.22]} />
        <meshStandardMaterial color="#8d8a86" />
      </mesh>
      <mesh position={[0.3, 0.52, 0]}>
        <boxGeometry args={[0.18, 0.16, 0.14]} />
        <meshStandardMaterial color="#8d8a86" />
      </mesh>
      <mesh position={[0.32, 0.66, 0.04]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.04, 0.14, 0.03]} />
        <meshStandardMaterial color="#6f6c68" />
      </mesh>
      <mesh position={[0.32, 0.66, -0.04]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[0.04, 0.14, 0.03]} />
        <meshStandardMaterial color="#6f6c68" />
      </mesh>
      {[
        [0.18, 0.08],
        [0.18, -0.08],
        [-0.18, 0.08],
        [-0.18, -0.08],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.13, z]}>
          <boxGeometry args={[0.06, 0.26, 0.06]} />
          <meshStandardMaterial color="#6f6c68" />
        </mesh>
      ))}
    </group>
  );
}

function Basket({ filled }: { filled: ItemKind[] }) {
  return (
    <group>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.3, 0.22, 0.24, 16, 1, true]} />
        <meshStandardMaterial color="#c98b4a" side={THREE.DoubleSide} roughness={1} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.22, 16]} />
        <meshStandardMaterial color="#a8703a" />
      </mesh>
      {filled.map((kind, i) => (
        <group key={i} position={[(i - (filled.length - 1) / 2) * 0.16, 0.06, 0]}>
          <Item kind={kind} scale={0.8} />
        </group>
      ))}
    </group>
  );
}

function Hole({ planted }: { planted: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 16]} />
        <meshStandardMaterial color="#5b3a1e" />
      </mesh>
      {planted && <Sprout />}
    </group>
  );
}

function Sprout() {
  return (
    <group>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.2, 6]} />
        <meshStandardMaterial color="#4caf50" />
      </mesh>
      <mesh position={[0.06, 0.18, 0]} rotation={[0, 0, -0.8]} scale={[1, 0.4, 0.6]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <meshStandardMaterial color="#6ad06a" />
      </mesh>
      <mesh position={[-0.06, 0.2, 0]} rotation={[0, 0, 0.8]} scale={[1, 0.4, 0.6]}>
        <sphereGeometry args={[0.07, 8, 6]} />
        <meshStandardMaterial color="#6ad06a" />
      </mesh>
    </group>
  );
}

function Plant({ watered }: { watered: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const target = watered ? 1.35 : 0.85;
    const s = THREE.MathUtils.lerp(ref.current.scale.x, target, Math.min(1, dt * 3));
    ref.current.scale.setScalar(s);
  });
  return (
    <group ref={ref} scale={0.85}>
      <mesh position={[0, 0.16, 0]}>
        <icosahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color={watered ? "#3fbf4f" : "#a3a95a"} flatShading />
      </mesh>
      {watered && (
        <mesh position={[0.05, 0.34, 0.03]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color="#ff6fa8" emissive="#ff6fa8" emissiveIntensity={0.3} />
        </mesh>
      )}
    </group>
  );
}

function Flag() {
  return (
    <group>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 6]} />
        <meshStandardMaterial color="#eeeeee" />
      </mesh>
      <mesh position={[0.12, 0.6, 0]}>
        <boxGeometry args={[0.24, 0.16, 0.02]} />
        <meshStandardMaterial color="#e74c3c" />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.28, 0.36, 24]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function Hut() {
  return (
    <group>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.32, 0.34, 0.44, 14]} />
        <meshStandardMaterial color="#d9a066" roughness={1} />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <coneGeometry args={[0.46, 0.4, 14]} />
        <meshStandardMaterial color="#c9a13c" roughness={1} flatShading />
      </mesh>
      <mesh position={[0.33, 0.16, 0]}>
        <boxGeometry args={[0.02, 0.28, 0.16]} />
        <meshStandardMaterial color="#5b3a1e" emissive="#ffb84d" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

function GoldStar() {
  const ref = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.2 : 0.09;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
  }, []);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 1.6;
  });
  return (
    <mesh ref={ref} geometry={geometry} position={[0, 0.35, 0]}>
      <meshStandardMaterial color="#ffd23f" emissive="#ffb000" emissiveIntensity={0.5} metalness={0.3} roughness={0.3} />
    </mesh>
  );
}

// ── Le robot ─────────────────────────────────────────────────────────────────

function RobotBody({
  model,
  parts,
  carrying,
  lightOn,
  sensing,
  paint,
}: {
  model: RobotModel;
  paint?: string;
  parts: readonly Part[];
  carrying: ItemKind | null;
  lightOn: boolean;
  sensing: { value: boolean; kind: "obstacle" | "couleur" } | null;
}) {
  const has = (p: Part) => parts.includes(p);
  const colors = paint ? { ...BODY[model], main: paint } : BODY[model];
  const lift = has("roues") ? 0 : -0.08;
  const blink = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (blink.current) blink.current.emissiveIntensity = Math.sin(clock.elapsedTime * 6) > 0 ? 1.2 : 0.1;
  });

  return (
    <group position={[0, lift, 0]}>
      {/* La caisse */}
      {model === "pirogue" ? (
        <group>
          <mesh position={[0, 0.24, 0]} scale={[1, 0.6, 0.55]}>
            <capsuleGeometry args={[0.24, 0.4, 4, 12]} />
            <meshStandardMaterial color={colors.main} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.3, 0]} scale={[1.02, 0.15, 0.57]}>
            <capsuleGeometry args={[0.24, 0.4, 4, 12]} />
            <meshStandardMaterial color={colors.light} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[model === "chariot" ? 0.72 : 0.6, 0.26, 0.5]} />
          <meshStandardMaterial color={colors.main} roughness={0.55} />
        </mesh>
      )}
      {/* La tête de Bitou : un dôme, un écran, deux yeux qui brillent */}
      <mesh position={[0.02, 0.41, 0]}>
        <sphereGeometry args={[0.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={colors.light} roughness={0.5} />
      </mesh>
      <mesh position={[0.21, 0.47, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.02, 0.12, 0.24]} />
        <meshStandardMaterial color="#10202a" roughness={0.3} />
      </mesh>
      {[0.06, -0.06].map((z) => (
        <mesh key={z} position={[0.225, 0.48, z]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.012, 0.05, 0.035]} />
          <meshStandardMaterial color="#7ef0e8" emissive="#7ef0e8" emissiveIntensity={1.4} />
        </mesh>
      ))}
      {/* L'antenne orange */}
      <mesh position={[-0.05, 0.66, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.14, 6]} />
        <meshStandardMaterial color="#7d8590" />
      </mesh>
      <mesh position={[-0.05, 0.74, 0]}>
        <sphereGeometry args={[0.035, 10, 8]} />
        <meshStandardMaterial color="#f0a030" emissive="#f0a030" emissiveIntensity={0.4} />
      </mesh>

      {/* Les roues */}
      {has("roues") ? (
        (model === "chariot" ? [-0.24, 0, 0.24] : [-0.19, 0.19]).flatMap((x) =>
          [0.28, -0.28].map((z) => (
            <group key={`${x}${z}`} position={[x, 0.12, z]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.12, 0.12, 0.08, 16]} />
                <meshStandardMaterial color="#2b2f36" roughness={0.9} />
              </mesh>
              <mesh position={[0, z > 0 ? 0.045 : -0.045, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.01, 12]} />
                <meshStandardMaterial color="#f0a030" />
              </mesh>
            </group>
          )),
        )
      ) : (
        [-0.2, 0.2].map((x) => (
          <mesh key={x} position={[x, 0.09, 0]}>
            <boxGeometry args={[0.06, 0.06, 0.4]} />
            <meshStandardMaterial color="#7d8590" />
          </mesh>
        ))
      )}

      {/* La pile, sur le dos ; sans elle, un trou et une lumière rouge qui clignote */}
      {has("pile") ? (
        <group position={[-0.33, 0.3, 0]}>
          <mesh>
            <boxGeometry args={[0.08, 0.2, 0.22]} />
            <meshStandardMaterial color="#3a3f47" />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.085, 0.08, 0.225]} />
            <meshStandardMaterial color="#f2c230" />
          </mesh>
          <mesh position={[-0.045, -0.03, 0]}>
            <boxGeometry args={[0.01, 0.03, 0.1]} />
            <meshStandardMaterial color="#5fd38a" emissive="#5fd38a" emissiveIntensity={1} />
          </mesh>
        </group>
      ) : has("batterie") ? null : (
        <group position={[-0.31, 0.3, 0]}>
          <mesh>
            <boxGeometry args={[0.03, 0.18, 0.2]} />
            <meshStandardMaterial color="#1a1d22" />
          </mesh>
          <mesh position={[-0.02, 0.12, 0]}>
            <sphereGeometry args={[0.025, 8, 6]} />
            <meshStandardMaterial ref={blink} color="#ff3b30" emissive="#ff3b30" />
          </mesh>
        </group>
      )}

      {/* La pince, et ce qu'elle porte */}
      {has("pince") && (
        <group position={[0.36, 0.2, 0]}>
          {[0.09, -0.09].map((z) => (
            <mesh key={z} position={[0.08, 0, z]} rotation={[0, z > 0 ? 0.5 : -0.5, 0]}>
              <boxGeometry args={[0.2, 0.04, 0.035]} />
              <meshStandardMaterial color="#f0a030" />
            </mesh>
          ))}
          {carrying && carrying !== "filet" && (
            <group position={[0.15, -0.05, 0]}>
              <Item kind={carrying} scale={0.75} />
            </group>
          )}
        </group>
      )}

      {/* L'arrosoir */}
      {has("arrosoir") && (
        <group position={[0.34, 0.22, has("pince") ? 0.2 : 0]}>
          <mesh>
            <cylinderGeometry args={[0.07, 0.08, 0.14, 12]} />
            <meshStandardMaterial color="#4caf50" />
          </mesh>
          <mesh position={[0.09, 0.03, 0]} rotation={[0, 0, -1]}>
            <cylinderGeometry args={[0.012, 0.018, 0.16, 6]} />
            <meshStandardMaterial color="#3a8f3e" />
          </mesh>
        </group>
      )}

      {/* La lampe */}
      {has("lampe") && (
        <group position={[0.08, 0.62, 0]}>
          <mesh>
            <sphereGeometry args={[0.07, 12, 10]} />
            <meshStandardMaterial
              color={lightOn ? "#fff1a8" : "#c9ced6"}
              emissive={lightOn ? "#ffd34d" : "#000000"}
              emissiveIntensity={lightOn ? 2 : 0}
            />
          </mesh>
          {lightOn && <pointLight color="#ffd88a" intensity={3} distance={3.5} decay={1.6} />}
        </group>
      )}

      {/* Le capteur d'obstacle, et son faisceau quand il regarde */}
      {has("capteur-obstacle") && (
        <group position={[0.31, 0.2, 0]}>
          {[0.08, -0.08].map((z) => (
            <mesh key={z} position={[0.01, 0, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.04, 0.04, 0.04, 12]} />
              <meshStandardMaterial color="#1d2430" />
            </mesh>
          ))}
          {sensing?.kind === "obstacle" && (
            <mesh position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <coneGeometry args={[0.25, 0.9, 16, 1, true]} />
              <meshBasicMaterial
                color={sensing.value ? "#ff5a4f" : "#5fe08a"}
                transparent
                opacity={0.35}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Le levier : un long bras sur un pivot, à l'avant ; il porte le filet */}
      {has("levier") && (
        <group position={[0.3, 0.3, has("pince") ? -0.2 : 0]}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.05, 0.08, 10]} />
            <meshStandardMaterial color="#7d8590" />
          </mesh>
          <mesh position={[0.12, 0.05, 0]} rotation={[0, 0, -0.35]}>
            <boxGeometry args={[0.42, 0.035, 0.05]} />
            <meshStandardMaterial color="#a5602c" />
          </mesh>
          {carrying === "filet" && (
            <group position={[0.3, -0.12, 0]}>
              <Item kind="filet" scale={0.6} />
            </group>
          )}
        </group>
      )}

      {/* L'interrupteur, sur le flanc */}
      {has("interrupteur") && (
        <group position={[-0.1, 0.32, 0.27]}>
          <mesh>
            <boxGeometry args={[0.1, 0.07, 0.03]} />
            <meshStandardMaterial color="#f4f1ea" />
          </mesh>
          <mesh position={[lightOn ? 0.02 : -0.02, 0, 0.02]}>
            <boxGeometry args={[0.04, 0.05, 0.02]} />
            <meshStandardMaterial color={lightOn ? "#5fd38a" : "#9aa3ad"} />
          </mesh>
        </group>
      )}

      {/* Le fil du circuit, de la pile à la lampe : cuivre ou ficelle */}
      {(has("fil-cuivre") || has("ficelle")) && (
        <mesh position={[-0.12, 0.5, -0.12]} rotation={[0, 0, 0.9]}>
          <torusGeometry args={[0.16, 0.012, 6, 16, Math.PI]} />
          <meshStandardMaterial color={has("fil-cuivre") ? "#c8773a" : "#e8dcc0"} metalness={has("fil-cuivre") ? 0.6 : 0} roughness={0.5} />
        </mesh>
      )}

      {/* Le panneau solaire, incliné sur le dos */}
      {has("panneau-solaire") && (
        <group position={[-0.16, 0.6, 0]} rotation={[0, 0, 0.35]}>
          <mesh>
            <boxGeometry args={[0.34, 0.02, 0.4]} />
            <meshStandardMaterial color="#2f5fa8" metalness={0.4} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.08, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.16, 6]} />
            <meshStandardMaterial color="#7d8590" />
          </mesh>
        </group>
      )}

      {/* La batterie, à la place de la pile */}
      {has("batterie") && (
        <mesh position={[-0.33, 0.3, 0]}>
          <boxGeometry args={[0.08, 0.2, 0.24]} />
          <meshStandardMaterial color="#2f8f5a" />
        </mesh>
      )}

      {/* Le moteur et sa courroie (ou l'élastique), près de la roue arrière */}
      {has("moteur") && (
        <mesh position={[-0.1, 0.2, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.1, 12]} />
          <meshStandardMaterial color="#7d8590" metalness={0.5} />
        </mesh>
      )}
      {(has("courroie") || has("elastique")) && (
        <mesh position={[-0.15, 0.16, 0.3]}>
          <torusGeometry args={[0.08, has("courroie") ? 0.018 : 0.008, 6, 16]} />
          <meshStandardMaterial color={has("courroie") ? "#2b2f36" : "#e8b0c8"} />
        </mesh>
      )}

      {/* Le cadre qui porte le seau */}
      {(has("cadre-triangle") || has("cadre-carre")) && (
        <mesh position={[0.05, 0.62, 0]} rotation={[Math.PI / 2, 0, has("cadre-triangle") ? 0 : Math.PI / 4]}>
          <torusGeometry args={[0.16, 0.02, 4, has("cadre-triangle") ? 3 : 4]} />
          <meshStandardMaterial color="#a5602c" />
        </mesh>
      )}

      {/* CM1 : le capteur de distance (deux yeux bleus), la lance, les engrenages */}
      {has("capteur-distance") && (
        <group position={[0.31, 0.3, 0]}>
          {[0.07, -0.07].map((z) => (
            <mesh key={z} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 0.05, 12]} />
              <meshStandardMaterial color="#2f5fa8" />
            </mesh>
          ))}
        </group>
      )}
      {has("lance") && (
        <group position={[0.3, 0.42, 0.12]} rotation={[0, 0, -0.3]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.035, 0.28, 8]} />
            <meshStandardMaterial color="#c0392b" />
          </mesh>
          <mesh position={[0.16, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.025, 0.06, 8]} />
            <meshStandardMaterial color="#9aa3ad" metalness={0.5} />
          </mesh>
        </group>
      )}
      {(has("engrenage-fort") || has("engrenage-rapide") || has("boite-vitesses")) && (
        <mesh position={[-0.05, 0.22, -0.29]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[has("engrenage-rapide") ? 0.07 : 0.11, has("engrenage-rapide") ? 0.07 : 0.11, 0.03, 12]} />
          <meshStandardMaterial color={has("boite-vitesses") ? "#5a6270" : "#f0a030"} metalness={0.4} />
        </mesh>
      )}

      {/* Le capteur de lumière, sur le dos : un petit œil jaune tourné vers le ciel */}
      {has("capteur-lumiere") && (
        <group position={[-0.2, 0.46, 0.14]}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.06, 0.06, 12]} />
            <meshStandardMaterial color="#1d2430" />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <sphereGeometry args={[0.035, 10, 8]} />
            <meshStandardMaterial color="#ffd34d" emissive="#ffd34d" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {/* Le capteur de couleur, sous le nez */}
      {has("capteur-couleur") && (
        <group position={[0.24, 0.08, 0]}>
          <mesh>
            <boxGeometry args={[0.08, 0.04, 0.1]} />
            <meshStandardMaterial color="#1d2430" />
          </mesh>
          {sensing?.kind === "couleur" && (
            <mesh position={[0, -0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.13, 16]} />
              <meshBasicMaterial color={sensing.value ? "#5fe08a" : "#ffffff"} transparent opacity={0.6} />
            </mesh>
          )}
        </group>
      )}

      <Cm2Parts has={has} />

      {model === "pompier" && (
        <group position={[-0.12, 0.5, 0]}>
          {/* La citerne et le gyrophare */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.1, 0.3, 12]} />
            <meshStandardMaterial color="#e9edf2" metalness={0.3} />
          </mesh>
          <mesh position={[0.12, 0.12, 0]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial color="#3d8fd6" emissive="#3d8fd6" emissiveIntensity={0.7} />
          </mesh>
        </group>
      )}

      {model === "arroseur" && (
        <mesh position={[-0.12, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.34, 12]} />
          <meshStandardMaterial color="#8fd0ff" transparent opacity={0.85} />
        </mesh>
      )}

      {/* L'ombre ronde */}
      <mesh position={[0, 0.005 - lift, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 20]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.18} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Robot({
  props,
  width,
  height,
  poseRef,
}: {
  props: SceneProps;
  width: number;
  height: number;
  poseRef: React.MutableRefObject<{ x: number; z: number; angle: number }>;
}) {
  const group = useRef<THREE.Group>(null);
  const shake = useRef({ key: -1, t: 1 });
  const { state, stepKey } = props;
  const [tx, tz] = toWorld(state.pose.at, width, height);
  const angle = ANGLE[state.pose.heading];
  const last = state.last;
  const sensing =
    (last?.kind === "sense" || last?.kind === "rule") && last.sensed
      ? { value: last.sensed.value, kind: last.sensed.cond.kind === "onColor" ? ("couleur" as const) : ("obstacle" as const) }
      : null;

  const lastKind = last?.kind;
  useEffect(() => {
    if (lastKind === "bump" || lastKind === "no-part" || lastKind === "sleep") shake.current = { key: stepKey, t: 0 };
  }, [stepKey, lastKind]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const k = Math.min(1, dt * 7);
    g.position.x = THREE.MathUtils.lerp(g.position.x, tx, k);
    g.position.z = THREE.MathUtils.lerp(g.position.z, tz, k);
    g.rotation.y = lerpAngle(g.rotation.y, angle, Math.min(1, dt * 9));
    // Le choc : le robot avance un peu, recule, et tremble.
    if (shake.current.t < 1) {
      shake.current.t = Math.min(1, shake.current.t + dt * 2.2);
      const t = shake.current.t;
      const push = Math.sin(t * Math.PI) * 0.18 * (last?.kind === "bump" ? 1 : 0);
      g.position.x += Math.cos(angle) * push;
      g.position.z -= Math.sin(angle) * push;
      g.rotation.z = Math.sin(t * 30) * 0.06 * (1 - t);
    } else {
      g.rotation.z = 0;
    }
    // Un petit rebond quand il roule.
    const moving = Math.abs(g.position.x - tx) + Math.abs(g.position.z - tz) > 0.02;
    g.position.y = moving ? Math.abs(Math.sin(performance.now() / 70)) * 0.02 : 0;
    poseRef.current = { x: g.position.x, z: g.position.z, angle: g.rotation.y };
  });

  return (
    <group ref={group} position={[tx, 0, tz]} rotation={[0, angle, 0]}>
      <RobotBody
        model={props.model}
        parts={props.parts}
        carrying={state.pose.carrying}
        lightOn={state.pose.lightOn}
        sensing={sensing}
        paint={props.paint}
      />
    </group>
  );
}

// ── La caméra ────────────────────────────────────────────────────────────────

function CameraRig({
  mode,
  width,
  height,
  workbench,
  poseRef,
}: {
  mode: CameraMode;
  width: number;
  height: number;
  workbench: boolean;
  poseRef: React.MutableRefObject<{ x: number; z: number; angle: number }>;
}) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3());
  const first = useRef(true);
  useFrame((_, dt) => {
    const { x, z, angle } = poseRef.current;
    const dx = Math.cos(angle);
    const dz = -Math.sin(angle);
    let pos: THREE.Vector3;
    let target: THREE.Vector3;
    if (workbench) {
      pos = new THREE.Vector3(1.55, 1.15, 1.85);
      target = new THREE.Vector3(0, 0.32, 0);
    } else if (mode === "dessus") {
      // Recule assez pour que tout le terrain tienne, en largeur comme en
      // profondeur, quelle que soit la forme de l'écran (portrait sur téléphone).
      const tan = Math.tan(THREE.MathUtils.degToRad(45 / 2));
      const aspect = camera instanceof THREE.PerspectiveCamera ? camera.aspect : 1;
      const needWide = (width / 2 + 0.7) / (tan * aspect);
      const needDeep = (height / 2 + 1.2) / tan;
      const distance = Math.max(needWide, needDeep, 3.2);
      pos = new THREE.Vector3(0, 0.8, 0.6).normalize().multiplyScalar(distance);
      target = new THREE.Vector3(0, 0, 0.15);
    } else if (mode === "derriere") {
      pos = new THREE.Vector3(x - dx * 2.1, 1.7, z - dz * 2.1);
      target = new THREE.Vector3(x + dx * 1.4, 0.2, z + dz * 1.4);
    } else {
      pos = new THREE.Vector3(x + dx * 0.3, 0.55, z + dz * 0.3);
      target = new THREE.Vector3(x + dx * 3, 0.25, z + dz * 3);
    }
    const k = first.current ? 1 : Math.min(1, dt * 4);
    first.current = false;
    camera.position.lerp(pos, k);
    look.current.lerp(target, k);
    camera.lookAt(look.current);
  });
  return null;
}

function Turntable({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.5;
  });
  return <group ref={ref}>{children}</group>;
}

const SLOT_POS: Record<Slot, [number, number, number]> = {
  dessous: [0, 0.1, 0.32],
  ventre: [-0.35, 0.3, 0],
  avant: [0.42, 0.22, 0],
  dessus: [0.08, 0.66, 0],
};

function SlotMarker({ slot }: { slot: Slot }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.2);
  });
  return (
    <mesh ref={ref} position={SLOT_POS[slot]}>
      <sphereGeometry args={[0.06, 12, 10]} />
      <meshBasicMaterial color="#ffd23f" transparent opacity={0.85} />
    </mesh>
  );
}

// ── Le terrain ───────────────────────────────────────────────────────────────

/** Un pas vers le bord du terrain le plus proche d'une case. */
function edgeOffset(cell: Cell, width: number, height: number): [number, number, number] {
  const gaps = [
    { d: cell.row, v: [0, 0, -0.85] as [number, number, number] },
    { d: height - 1 - cell.row, v: [0, 0, 0.85] as [number, number, number] },
    { d: cell.col, v: [-0.85, 0, 0] as [number, number, number] },
    { d: width - 1 - cell.col, v: [0.85, 0, 0] as [number, number, number] },
  ];
  gaps.sort((a, b) => a.d - b.d);
  return gaps[0].v;
}

function Terrain(props: SceneProps & { width: number; height: number }) {
  const { rows, theme, width, height, state, ghost, onCellTap, chosenCell } = props;
  const colors = THEME[theme];
  const decorations = useMemo(() => {
    const out: { x: number; z: number; big: boolean }[] = [];
    const spots = [
      [-1.4, -1.2],
      [1.4, -1.4],
      [-1.6, 1.3],
      [1.5, 1.2],
      [0.3, -1.7],
    ];
    spots.forEach(([fx, fz], i) => {
      out.push({ x: (fx * (width + 1)) / 2, z: (fz * (height + 1)) / 2, big: i % 2 === 0 });
    });
    return out;
  }, [width, height]);

  const ghostKeys = useMemo(() => new Set((ghost ?? []).map(cellKey)), [ghost]);

  const cells: React.ReactNode[] = [];
  rows.forEach((line, row) => {
    [...line].forEach((ch, col) => {
      const cell = { row, col };
      const k = cellKey(cell);
      const [x, z] = toWorld(cell, width, height);
      const tile = TILE_COLOR[ch] ?? ((row + col) % 2 === 0 ? colors.a : colors.b);
      const chosen = chosenCell && chosenCell.row === row && chosenCell.col === col;
      cells.push(
        <group key={k} position={[x, 0, z]}>
          <mesh
            position={[0, -0.05, 0]}
            onPointerDown={
              onCellTap
                ? (event) => {
                    event.stopPropagation();
                    onCellTap(cell);
                  }
                : undefined
            }
          >
            <boxGeometry args={[0.96, 0.1, 0.96]} />
            <meshStandardMaterial color={chosen ? "#ffd23f" : tile} roughness={0.95} />
          </mesh>
          {ghostKeys.has(k) && (
            <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.12, 14]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.75} depthWrite={false} />
            </mesh>
          )}
          {ch === "S" && <Stone />}
          {ch === "x" && <Fire out={state.watered.has(k)} />}
          {ch === "h" && <Ramp />}
          {(ch === "B" || ch === "Q" || ch === "C") && <Machine ch={ch} on={state.operated.has(k)} />}
          {WASTE_CHAR[ch] && <Waste kind={WASTE_CHAR[ch]} sorted={state.sorted.get(k)} />}
          {ch === "T" && <Tree />}
          {ch === "A" && <Donkey />}
          {ch === "G" && <Flag />}
          {ch === "H" && (
            <>
              <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.32, 20]} />
                <meshStandardMaterial color="#ffcf6b" emissive="#ffb84d" emissiveIntensity={0.5} />
              </mesh>
              {/* La case de Mame, juste derrière la case d'arrivée, vers le bord le plus proche. */}
              <group position={edgeOffset(cell, width, height)}>
                <Hut />
              </group>
            </>
          )}
          {ch === "*" && <GoldStar />}
          {(ch === "m" || ch === "u" || ch === "n" || ch === "f") && !state.taken.has(k) && (
            <Item kind={ch === "m" ? "mangue" : ch === "u" ? "seau" : ch === "f" ? "filet" : "graine"} />
          )}
          {ch === "K" && (
            <Basket
              filled={[...state.dropped.entries()].filter(([key]) => key === k).map(([, kind]) => kind)}
            />
          )}
          {ch === "p" && <Hole planted={state.dropped.has(k)} />}
          {ch === "w" && <Plant watered={state.watered.has(k)} />}
        </group>,
      );
    });
  });

  return (
    <group>
      <mesh position={[0, -0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[Math.max(width, height) + 9, 40]} />
        <meshStandardMaterial color={colors.around} roughness={1} />
      </mesh>
      {/* Le bord du terrain */}
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[width + 0.25, 0.06, height + 0.25]} />
        <meshStandardMaterial color={theme === "fleuve" ? "#a0794a" : "#a5602c"} />
      </mesh>
      {cells}
      {decorations.map((d, i) => (
        <group key={i} position={[d.x, 0, d.z]}>
          {theme === "fleuve" ? null : <Tree big={d.big} />}
        </group>
      ))}
    </group>
  );
}

// ── La scène entière ─────────────────────────────────────────────────────────

function SceneContent(props: SceneProps) {
  const height = props.rows.length;
  const width = props.rows[0]?.length ?? 1;
  const poseRef = useRef({ x: 0, z: 0, angle: 0 });
  // En mode règles, la nuit peut tomber pendant le programme (« quand la nuit tombe »).
  const night = Boolean(props.night || props.state.last?.dark);

  return (
    <>
      {night && <color attach="background" args={["#1e2a4a"]} />}
      <hemisphereLight args={[night ? "#5a6fb0" : "#ffffff", night ? "#1a1f33" : "#8a7a55", night ? 0.45 : 1.1]} />
      <directionalLight position={[3, 6, 4]} intensity={night ? 0.25 : 1.3} color={night ? "#9fb4ff" : "#fff6e0"} />
      <CameraRig mode={props.camera} width={width} height={height} workbench={Boolean(props.workbench)} poseRef={poseRef} />
      {props.workbench ? (
        <group>
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[0.7, 0.75, 0.12, 32]} />
            <meshStandardMaterial color="#a5602c" />
          </mesh>
          <Turntable>
            <RobotBody model={props.model} parts={props.parts} carrying={null} lightOn={false} sensing={null} paint={props.paint} />
            {(props.emptySlots ?? []).map((slot) => (
              <SlotMarker key={slot} slot={slot} />
            ))}
          </Turntable>
        </group>
      ) : (
        <>
          <Terrain {...props} width={width} height={height} />
          <Robot props={props} width={width} height={height} poseRef={poseRef} />
        </>
      )}
    </>
  );
}

export function RoboticsScene(props: SceneProps) {
  return (
    <Canvas
      frameloop={props.live === false ? "demand" : "always"}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      camera={{ fov: 45, near: 0.05, far: 60, position: [0, 6, 6] }}
      style={{ touchAction: "manipulation" }}
    >
      <SceneContent {...props} />
    </Canvas>
  );
}
