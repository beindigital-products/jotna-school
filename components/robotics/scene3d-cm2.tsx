/**
 * LES OBJETS 3D DU NIVEAU 6 (CM2) : les déchets du trieur, les machines à
 * actionner (barrière, pompe, presse) et les pièces nouvelles du robot.
 * `scene3d.tsx` les pose sur les cases ; rien n'est calculé ici.
 */

import { WASTE, type Bin, type Part, type WasteKind } from "@/lib/robotics/engine";

/** La couleur de chaque bac du trieur. */
export const BIN_COLOR: Record<Bin, string> = { plastique: "#f6c452", metal: "#9aa3ad", papier: "#3d8fd6", verre: "#4caf50" };

/** Le déchet que montre un caractère du monde. */
export const WASTE_CHAR: Record<string, WasteKind> = Object.fromEntries(
  (Object.keys(WASTE) as WasteKind[]).map((kind) => [WASTE[kind].char, kind]),
);

/** Un déchet posé sur le tapis ; un anneau de la couleur du bac quand il est rangé (rouge s'il est mal rangé). */
export function Waste({ kind, sorted }: { kind: WasteKind; sorted?: { bin: Bin | null; right: boolean } }) {
  return (
    <group>
      <WasteMesh kind={kind} />
      {sorted && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.3, 0.42, 24]} />
          <meshBasicMaterial color={sorted.right && sorted.bin ? BIN_COLOR[sorted.bin] : "#e74c3c"} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

function WasteMesh({ kind }: { kind: WasteKind }) {
  switch (kind) {
    case "bouteille":
      return (
        <group position={[0, 0.17, 0]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.09, 0.26, 12]} />
            <meshStandardMaterial color="#5aa7e8" transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.035, 0.07, 0.08, 10]} />
            <meshStandardMaterial color="#2f5fa8" />
          </mesh>
        </group>
      );
    case "canette":
      return (
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.18, 14]} />
          <meshStandardMaterial color="#b8c0ca" metalness={0.6} roughness={0.3} />
        </mesh>
      );
    case "conserve":
      return (
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.18, 16]} />
          <meshStandardMaterial color="#8d96a3" metalness={0.5} roughness={0.4} />
        </mesh>
      );
    case "journal":
      return (
        <mesh position={[0, 0.04, 0]} rotation={[0, 0.3, 0]}>
          <boxGeometry args={[0.34, 0.05, 0.26]} />
          <meshStandardMaterial color="#f4f1e8" />
        </mesh>
      );
    case "bocal":
      return (
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.26, 14]} />
          <meshStandardMaterial color="#6fcf7a" transparent opacity={0.7} />
        </mesh>
      );
    case "sac":
      return (
        <mesh position={[0, 0.1, 0]} scale={[1, 0.7, 1]}>
          <dodecahedronGeometry args={[0.15, 0]} />
          <meshStandardMaterial color="#f4f4f4" roughness={1} />
        </mesh>
      );
  }
}

/** Une machine : la barrière (levée une fois actionnée), la pompe (`Q`), la presse (`C`). */
export function Machine({ ch, on }: { ch: string; on: boolean }) {
  if (ch === "B") {
    return (
      <group>
        <mesh position={[0, 0.2, -0.38]}>
          <boxGeometry args={[0.12, 0.4, 0.12]} />
          <meshStandardMaterial color="#5a6270" />
        </mesh>
        <mesh position={on ? [0, 0.62, -0.38] : [0, 0.34, 0]} rotation={on ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
          <boxGeometry args={[0.08, 0.08, 0.86]} />
          <meshStandardMaterial color={on ? "#5fd38a" : "#e74c3c"} />
        </mesh>
      </group>
    );
  }
  return (
    <group>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.6, 0.44, 0.6]} />
        <meshStandardMaterial color={ch === "Q" ? "#3d8fd6" : "#7c8591"} />
      </mesh>
      <mesh position={[0, on ? 0.56 : 0.5, 0]}>
        <cylinderGeometry args={[0.08, 0.08, on ? 0.3 : 0.16, 10]} />
        <meshStandardMaterial color={on ? "#5fd38a" : "#f0a030"} emissive={on ? "#5fd38a" : "#000000"} emissiveIntensity={on ? 0.5 : 0} />
      </mesh>
    </group>
  );
}

/** Les pièces du CM2 sur le robot : capteur de ligne, caméra, mécanisme, renfort. */
export function Cm2Parts({ has }: { has: (part: Part) => boolean }) {
  return (
    <group>
      {has("capteur-ligne") && (
        <mesh position={[0.28, 0.05, 0]}>
          <boxGeometry args={[0.06, 0.03, 0.22]} />
          <meshStandardMaterial color="#1d2430" emissive="#ff5a4e" emissiveIntensity={0.3} />
        </mesh>
      )}
      {has("camera") && (
        <group position={[0.12, 0.6, 0]}>
          <mesh>
            <boxGeometry args={[0.14, 0.12, 0.18]} />
            <meshStandardMaterial color="#2f5fa8" />
          </mesh>
          <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.04, 12]} />
            <meshStandardMaterial color="#8fd0ff" emissive="#8fd0ff" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}
      {(has("bielle") || has("came") || has("cremaillere")) && (
        <mesh position={[0.3, 0.3, -0.12]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.04, 10]} />
          <meshStandardMaterial color="#f0a030" metalness={0.4} />
        </mesh>
      )}
      {has("renfort") && (
        <mesh position={[-0.05, 0.5, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.16, 0.025, 4, 3]} />
          <meshStandardMaterial color="#9aa3ad" metalness={0.6} />
        </mesh>
      )}
    </group>
  );
}
