/**
 * LE MOTEUR DES « ROBOTS DE BITOU » : UN MONDE, UN ROBOT MONTÉ ET UN PROGRAMME
 * ENTRENT ; LES PAS DU ROBOT ET UN VERDICT SORTENT.
 *
 * Ce fichier est PUR : ni React, ni three.js, ni Convex, ni horloge. L'écran 3D
 * s'en sert pour animer le robot pas à pas ; le serveur pourra s'en servir pour
 * rejouer un programme et juger la réussite (`docs/module-robotique.md`, §7).
 * Aucun code d'enfant n'est exécuté : un programme est une liste de blocs d'un
 * catalogue fermé.
 *
 * LE MONDE s'écrit en lignes de caractères, lisibles en revue :
 *   `R` le départ du robot      `.` le sol libre
 *   `S` une pierre (obstacle)   `T` un arbre (obstacle)   `A` l'âne (obstacle)
 *   `G` le drapeau à atteindre  `H` la case de Mame (à atteindre, la nuit)
 *   `m` une mangue à prendre    `u` le seau à prendre     `n` le sac de graines
 *   `f` le filet de pêche, lourd : seul le levier le soulève
 *   `K` le panier où déposer    `p` un trou où planter (déposer une graine)
 *   `w` une plante à arroser    `*` l'étoile dorée (bonus, facultative)
 *   `r` `y` `v` une dalle rouge, jaune ou verte (le capteur de couleur les lit)
 *   `x` un feu (obstacle ; s'en approcher à côté brûle, la lance l'éteint de loin)
 *   `h` une rampe (il faut un engrenage fort, lent, pour la monter)
 *   `k` la ligne noire au sol (le capteur de ligne la voit)
 *   `B` une barrière, `Q` une pompe, `C` une presse : des machines que le robot
 *       actionne avec le bon mécanisme (crémaillère, bielle, came)
 *   `b` `c` `o` `j` `e` `d` des déchets à trier (bouteille, canette, conserve,
 *       journal, bocal, sac) : le trieur les range d'après ses exemples
 *
 * LA RÈGLE DE RÉUSSITE : tous les buts de la mission sont tenus QUAND LE
 * PROGRAMME EST FINI. Le robot ne devine pas qu'il est arrivé : il exécute
 * toutes ses cartes, et lit son capteur à chaque tour de boucle (revue du
 * 13 décembre 2026, P0-1 : un robot qui s'arrêtait seul au but n'avait jamais
 * besoin de son capteur). Un robot qui est passé par le but sans s'y arrêter
 * finit en « overshoot », pas en « unfinished ». Un choc arrête le programme :
 * le robot dit « oups », l'enfant corrige.
 *
 * LES PIÈCES comptent. Sans pile, le robot ne fait rien. Sans roues, il ne
 * roule pas. Sans pince, il ne prend rien. Sans capteur, il ne sent rien : une
 * condition qui demande un capteur absent arrête le programme et le dit.
 */

export type Dir = "up" | "down" | "left" | "right";
export type FloorColor = "r" | "y" | "v" | "k";
export type ItemKind = "mangue" | "seau" | "graine" | "filet";

/** Les pièces qu'on monte sur un robot (`components/robotics/part-icons.tsx`). */
export type Part =
  | "roues"
  | "pile"
  | "pince"
  | "arrosoir"
  | "lampe"
  | "capteur-obstacle"
  | "capteur-couleur"
  | "capteur-lumiere"
  /** Un long bras sur un pivot : il soulève ce que la pince ne peut pas (le filet). */
  | "levier"
  /** Le fil du circuit de la lampe : le cuivre conduit, la ficelle non. */
  | "fil-cuivre"
  | "ficelle"
  /** Il ouvre et ferme le circuit de la lampe : sans lui, le programme ne peut pas l'allumer. */
  | "interrupteur"
  /** CE2, la chaîne d'énergie : la batterie se recharge au soleil par le panneau solaire. */
  | "batterie"
  | "panneau-solaire"
  /** Le moteur fait tourner la poulie ; la courroie la relie aux roues (l'élastique glisse). */
  | "moteur"
  | "courroie"
  | "elastique"
  /** Le cadre qui porte le seau plein : le triangle tient, le carré se tord. */
  | "cadre-triangle"
  | "cadre-carre"
  /** CM1 : le capteur de distance (combien de cases jusqu'à l'obstacle). */
  | "capteur-distance"
  /** La lance à incendie : elle éteint un feu jusqu'à trois cases devant. */
  | "lance"
  /** Les engrenages : fort et lent (il monte les rampes), ou rapide et faible. */
  | "engrenage-fort"
  | "engrenage-rapide"
  /** La boîte de vitesses : les cartes « vitesse lente » et « vitesse rapide ». */
  | "boite-vitesses"
  /** CM2 : le capteur de ligne (devant, à gauche, à droite). */
  | "capteur-ligne"
  /** Les mécanismes qui changent un mouvement : bielle (pompe), came (presse), crémaillère (barrière). */
  | "bielle"
  | "came"
  | "cremaillere"
  /** Solide ou fragile : le renfort porte une charge lourde, le ruban adhésif non. */
  | "renfort"
  | "ruban"
  /** La caméra du trieur : elle voit la couleur et la forme ; la balance pèse. */
  | "camera";

export type Cond =
  | { kind: "obstacleAhead" }
  | { kind: "freeAhead" }
  | { kind: "onColor"; color: FloorColor }
  /**
   * Moins de `cells` cases libres entre le robot et l'obstacle devant (le capteur de distance).
   * `twice` : quand la mesure dit « près », le robot mesure une seconde fois, sans bouger, et
   * croit la seconde (contre le bruit, CM2).
   */
  | { kind: "near"; cells: number; twice?: boolean }
  /** CM2 : la ligne noire devant le robot, à sa gauche ou à sa droite (le capteur de ligne). */
  | { kind: "line"; side: "ahead" | "left" | "right" };

/**
 * CE QUI DÉCLENCHE UNE RÈGLE « QUAND… ALORS » (CE1).
 * - `button` et `dark` sont des MOMENTS : la règle joue à la tique où l'on
 *   touche le bouton, à la tique où la nuit tombe, et pas après.
 * - `obstacle` et `color` sont des ÉTATS : la règle joue à chaque tique où
 *   l'obstacle est devant, où le robot est sur la couleur.
 */
export type Trigger =
  | { kind: "button" }
  | { kind: "dark" }
  | { kind: "obstacle" }
  | { kind: "color"; color: FloorColor };

/**
 * LE CATALOGUE FERMÉ DES BLOCS.
 * - `move` : une flèche absolue (CI, CP) ; le robot se tourne vers elle et avance.
 * - `forward`, `turn` : le robot a un avant (CE1 et plus).
 * - `pick`, `drop` : la pince prend ou pose ce qui est sous le robot.
 * - `water` : l'arrosoir arrose la plante sous le robot.
 * - `light` : la lampe s'allume ou s'éteint.
 * - `repeat`, `until`, `if` : les boucles et la condition.
 * - `when` : une règle « quand… alors » (voir `run`, le mode règles) ; `go` et
 *   `stop` y mettent le moteur en marche ou l'arrêtent.
 */
export type Block =
  | { kind: "move"; dir: Dir }
  /** `n` : la carte à réglage « avance 2, 3 » (CM2) ; une case sinon. */
  | { kind: "forward"; n?: number }
  | { kind: "turn"; side: "left" | "right" }
  | { kind: "pick" }
  | { kind: "drop" }
  | { kind: "water" }
  | { kind: "light"; on: boolean }
  | { kind: "repeat"; times: number; body: readonly Block[] }
  | { kind: "until"; cond: Cond; body: readonly Block[] }
  | { kind: "if"; cond: Cond; then: readonly Block[]; else?: readonly Block[] }
  | { kind: "when"; trigger: Trigger; body: readonly Block[] }
  | { kind: "go" }
  | { kind: "stop" }
  /** Le robot attend au soleil : le panneau solaire remplit la batterie (pas la nuit). */
  | { kind: "charge" }
  /** CM1 : la variable « compteur » augmente de 1 ; « répète compteur fois » la relit. */
  | { kind: "count" }
  | { kind: "repeatCount"; body: readonly Block[] }
  /** CM1 : « mon bloc », une suite de cartes nommée, appelée ailleurs (pas d'appel dans lui-même). */
  | { kind: "define"; body: readonly Block[] }
  | { kind: "call" }
  /** CM1 : la boîte de vitesses passe en lente (forte) ou en rapide. */
  | { kind: "gear"; fast: boolean }
  /** CM2 : le robot actionne la machine devant lui (barrière, pompe, presse). */
  | { kind: "operate" }
  /** CM2 : un exemple donné au trieur (« la canette va au métal »). */
  | { kind: "example"; item: WasteKind; bin: Bin };

/** CM2 : les déchets du trieur, et ce que sa caméra et sa balance en voient. */
export type WasteKind = "bouteille" | "canette" | "conserve" | "journal" | "bocal" | "sac";
export type Bin = "plastique" | "metal" | "papier" | "verre";
export const WASTE: Record<WasteKind, { char: string; bin: Bin; couleur: string; poids: "léger" | "lourd"; forme: string }> = {
  bouteille: { char: "b", bin: "plastique", couleur: "bleu", poids: "léger", forme: "haute" },
  canette: { char: "c", bin: "metal", couleur: "gris", poids: "léger", forme: "ronde" },
  conserve: { char: "o", bin: "metal", couleur: "gris", poids: "lourd", forme: "ronde" },
  journal: { char: "j", bin: "papier", couleur: "blanc", poids: "léger", forme: "plate" },
  bocal: { char: "e", bin: "verre", couleur: "vert", poids: "lourd", forme: "haute" },
  sac: { char: "d", bin: "plastique", couleur: "blanc", poids: "léger", forme: "molle" },
};
const WASTE_OF: Record<string, WasteKind> = Object.fromEntries(
  (Object.keys(WASTE) as WasteKind[]).map((kind) => [WASTE[kind].char, kind]),
);
/** Les machines et le mécanisme qui les actionne. */
const MACHINE_PART: Record<string, Part> = { B: "cremaillere", Q: "bielle", C: "came" };

export type Goal =
  | { kind: "reach" }
  | { kind: "collect" }
  | { kind: "deliver" }
  | { kind: "plant" }
  | { kind: "water" }
  | { kind: "lightOn" }
  /** La lampe est allumée à la fin, et ne l'a jamais été en plein jour (on garde la pile). */
  | { kind: "nightLight" }
  | { kind: "reachColor"; color: FloorColor }
  /** Arrêté juste devant un obstacle, sans l'avoir touché (le capteur d'obstacle). */
  | { kind: "nearObstacle" }
  /** Tous les feux sont éteints. */
  | { kind: "extinguish" }
  /** CM2 : toutes les machines (pompe, presse) ont été actionnées. */
  | { kind: "operate" }
  /** CM2 : tous les déchets sont dans le bon bac. */
  | { kind: "sort" };

export interface World {
  rows: readonly string[];
  /** Où le robot regarde au départ (défaut : à droite). */
  heading?: Dir;
  goals: readonly Goal[];
  /**
   * Mains précises : une pince qui se ferme sur rien, ou qui pose hors du panier,
   * arrête le programme (verdict « miss »). Pour les missions où « prends » et
   * « pose » partout dans une boucle contourneraient la notion.
   */
  strictHands?: boolean;
  /**
   * La lampe est sur un circuit à monter : pour l'allumer ou l'éteindre, il faut
   * un fil qui conduit (`fil-cuivre`) et un interrupteur.
   */
  circuit?: boolean;
  /**
   * CE2, la chaîne d'énergie : pour rouler, il faut le moteur et la courroie ; pour
   * porter le seau plein, le cadre en triangle.
   */
  chain?: boolean;
  /** CE2 : la batterie tient ce nombre de cases ; « recharge » la remplit au soleil. */
  energy?: number;
  /** Il fait nuit pendant tout le programme : pas de soleil pour le panneau. */
  night?: boolean;
  /**
   * CM1, les engrenages : rouler demande un engrenage (fort ou rapide). Une case
   * coûte 2 tops en lent, 1 en rapide ; `timeLimit` est le temps du feu vert.
   */
  gears?: boolean;
  timeLimit?: number;
  /** Mode règles : les tiques où l'on touche le bouton du robot (défaut : la tique 0). */
  taps?: readonly number[];
  /** Mode règles : la tique où la nuit tombe (le capteur de lumière la sent). */
  darkFrom?: number;
  /** CM2 : le capteur de distance lit `offset` cases de trop (il faut régler son seuil). */
  offset?: number;
  /** CM2 : les mesures de distance (comptées à partir de 0) qui lisent un faux écho, « 0 case ». */
  noise?: readonly number[];
  /** CM2 : la charge est lourde, prendre demande le renfort. */
  heavy?: boolean;
  /** CM2 : le trieur range les déchets d'après ses exemples, sans rouler. */
  sort?: boolean;
}

export interface Cell {
  row: number;
  col: number;
}

export type StepKind =
  | "move"
  | "turn"
  | "bump"
  | "pick"
  | "pick-miss"
  | "drop"
  | "drop-miss"
  | "water"
  | "water-miss"
  | "light"
  | "sense"
  | "no-part"
  | "sleep"
  /** Mode règles : une règle a joué (son index est celui de sa carte « quand »). */
  | "rule"
  /** La batterie se remplit au soleil, ou pas (`charge-miss` : la nuit). */
  | "charge"
  | "charge-miss"
  /** Le compteur augmente ; trop près d'un feu ; la rampe fait caler ; on change de vitesse. */
  | "count"
  | "burn"
  | "stall"
  | "gear"
  /** CM2 : une machine actionnée, ou rien devant ; un déchet rangé (juste ou faux). */
  | "operate"
  | "operate-miss"
  | "sort"
  /** Mode règles : rien ne se passe pendant une tique, on attend un moment. */
  | "wait";

export interface Step {
  /** La carte de premier rang qui a produit ce pas (à partir de 0). */
  index: number;
  kind: StepKind;
  /** Où est le robot APRÈS ce pas. Un choc ne le déplace pas. */
  at: Cell;
  heading: Dir;
  /** Ce que porte la pince après ce pas. */
  carrying: ItemKind | null;
  lightOn: boolean;
  /** La pièce qui manquait (`no-part`, `sleep`). */
  part?: Part;
  /** Ce qu'un capteur a lu (`sense`) : vrai ou faux, et la couleur lue. */
  sensed?: { cond: Cond; value: boolean; color: FloorColor | null };
  /** La case où l'objet a été pris, posé, arrosé (`pick`, `drop`, `water`). */
  target?: Cell;
  /** Mode règles : il fait nuit pendant ce pas. */
  dark?: boolean;
  /** Ce qui reste dans la batterie après ce pas (mondes `energy`). */
  energy?: number;
  /** Le temps passé après ce pas (mondes `timeLimit`). */
  time?: number;
  /** La valeur du compteur après ce pas, s'il a servi. */
  counter?: number;
  /** Mondes `gears` : la vitesse rapide est passée. */
  fast?: boolean;
  /** CM2 : le bac choisi par le trieur (`sort`), et s'il est juste. */
  bin?: Bin | null;
  right?: boolean;
  /** CM2 : la distance lue par le capteur, bruit compris (`sense` d'une condition `near`). */
  reading?: number;
  /** CM2 : combien de mesures de distance le robot a faites jusqu'ici (le bruit tombe sur l'une d'elles). */
  readings?: number;
}

export type Outcome = "success" | "bump" | "unfinished" | "overshoot" | "no-part" | "sleep" | "too-long" | "miss" | "endless" | "empty" | "burn" | "stall" | "late" | "wrong";

export interface RunResult {
  steps: readonly Step[];
  outcome: Outcome;
  /** L'étoile dorée a été touchée. */
  gotStar: boolean;
  /** Le nombre de cartes du programme, blocs imbriqués compris. */
  blockCount: number;
}

/** Au-delà, le programme tourne en rond : on l'arrête. */
export const MAX_STEPS = 300;
/** Le nombre de cartes jouées au plus (boucles comprises). */
export const MAX_PLAYED = 2000;

/** Mode règles : au-delà de tant de tiques, le robot ne s'arrête jamais (« endless »). */
export const MAX_TICKS = 40;

const DELTA: Record<Dir, Cell> = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
};

const LEFT_OF: Record<Dir, Dir> = { up: "left", left: "down", down: "right", right: "up" };
const RIGHT_OF: Record<Dir, Dir> = { up: "right", right: "down", down: "left", left: "up" };

const OBSTACLES = new Set(["S", "T", "A", "x", "B", "Q", "C"]);
const ITEM_OF: Record<string, ItemKind> = { m: "mangue", u: "seau", n: "graine", f: "filet" };
const COLORS = new Set<FloorColor>(["r", "y", "v", "k"]);

export function turned(dir: Dir, side: "left" | "right"): Dir {
  return side === "left" ? LEFT_OF[dir] : RIGHT_OF[dir];
}

export function findChars(rows: readonly string[], chars: string): Cell[] {
  const cells: Cell[] = [];
  rows.forEach((line, row) => {
    [...line].forEach((ch, col) => {
      if (chars.includes(ch)) cells.push({ row, col });
    });
  });
  return cells;
}

export function charAt(rows: readonly string[], cell: Cell): string | null {
  if (cell.row < 0 || cell.row >= rows.length) return null;
  const line = rows[cell.row];
  if (cell.col < 0 || cell.col >= line.length) return null;
  return line[cell.col];
}

export function startOf(world: World): Cell {
  const [start] = findChars(world.rows, "R");
  if (!start) throw new Error("Le monde n'a pas de départ R");
  return start;
}

const key = (cell: Cell) => `${cell.row},${cell.col}`;

export function countBlocks(program: readonly Block[]): number {
  let total = 0;
  for (const block of program) {
    total += 1;
    if (block.kind === "repeat" || block.kind === "until") total += countBlocks(block.body);
    if (block.kind === "if") total += countBlocks(block.then) + countBlocks(block.else ?? []);
    if (block.kind === "when" || block.kind === "repeatCount" || block.kind === "define") total += countBlocks(block.body);
  }
  return total;
}

/** La pièce que demande une condition. */
export function sensorFor(cond: Cond): Part {
  if (cond.kind === "near") return "capteur-distance";
  if (cond.kind === "line") return "capteur-ligne";
  return cond.kind === "onColor" ? "capteur-couleur" : "capteur-obstacle";
}

/** La pièce que demande un déclencheur : le bouton est sur tous les robots. */
export function triggerPart(trigger: Trigger): Part | null {
  switch (trigger.kind) {
    case "button":
      return null;
    case "dark":
      return "capteur-lumiere";
    case "obstacle":
      return "capteur-obstacle";
    case "color":
      return "capteur-couleur";
  }
}

/** Un programme en mode règles : au moins une carte « quand » au premier rang. */
export function isRules(program: readonly Block[]): boolean {
  return program.some((block) => block.kind === "when");
}

/** La pièce que demande un bloc d'action, s'il en demande une. */
export function partFor(block: Block): Part | null {
  switch (block.kind) {
    case "move":
    case "forward":
      return "roues";
    case "pick":
    case "drop":
      return "pince";
    case "water":
      return "arrosoir";
    case "light":
      return "lampe";
    case "charge":
      return "panneau-solaire";
    case "gear":
      return "boite-vitesses";
    case "example":
      return "camera";
    default:
      return null;
  }
}

class Stop extends Error {
  constructor(readonly outcome: Outcome) {
    super(outcome);
  }
}

/**
 * Exécute un programme. `parts` : les pièces montées sur le robot.
 *
 * LE MODE RÈGLES (CE1, `docs/module-robotique-moteur.md`) : quand le programme
 * a des cartes « quand », il n'est plus une suite lue une fois. Le monde avance
 * d'une tique à la fois. À chaque tique :
 *   1. on lit les règles dans l'ordre ; la PREMIÈRE dont le déclencheur est
 *      vrai joue, et elle seule (l'ordre est la priorité) ;
 *   2. ses cartes s'exécutent (tourner, allumer, démarrer, arrêter…) ;
 *   3. si le moteur tourne, le robot avance d'une case.
 * Le programme est fini quand le moteur est arrêté, que plus rien ne change et
 * qu'aucun moment (bouton, nuit) n'est à venir. Au-delà de `MAX_TICKS`, le
 * robot ne s'arrête jamais : verdict « endless ». Une carte posée hors d'une
 * règle ne fait rien.
 */
/**
 * LE TRIEUR (CM2) : il ne roule pas. Les cartes du programme sont des exemples
 * (« la canette va au métal ») ; il range chaque déchet du tapis, dans l'ordre
 * de lecture, dans le bac de l'exemple qui lui ressemble le plus (couleur,
 * poids, forme ; à égalité, le premier exemple donné). Il s'arrête au premier
 * déchet mal rangé : verdict « wrong ». C'est un apprentissage par l'exemple :
 * avec de mauvais exemples, il se trompe.
 */
function runSort(world: World, parts: readonly Part[], program: readonly Block[]): RunResult {
  const steps: Step[] = [];
  const heading = world.heading ?? "right";
  const examples = program.flatMap((block) => (block.kind === "example" ? [block] : []));
  const base = (at: Cell): Omit<Step, "index" | "kind"> => ({ at, heading, carrying: null, lightOn: false });
  const result = (outcome: Outcome): RunResult => ({ steps, outcome, gotStar: false, blockCount: countBlocks(program) });
  if (examples.length > 0 && !parts.includes("camera")) {
    steps.push({ index: 0, kind: "no-part", part: "camera", ...base(startOf(world)) });
    return result("no-part");
  }
  const cells: { cell: Cell; kind: WasteKind }[] = [];
  world.rows.forEach((row, r) => [...row].forEach((ch, c) => WASTE_OF[ch] && cells.push({ cell: { row: r, col: c }, kind: WASTE_OF[ch] })));
  for (const { cell, kind } of cells) {
    const seen = WASTE[kind];
    let chosen: { bin: Bin; distance: number; index: number } | null = null;
    for (let index = 0; index < examples.length; index++) {
      const known = WASTE[examples[index].item];
      const distance = Number(known.couleur !== seen.couleur) + Number(known.poids !== seen.poids) + Number(known.forme !== seen.forme);
      if (!chosen || distance < chosen.distance) chosen = { bin: examples[index].bin, distance, index };
    }
    const right = chosen?.bin === seen.bin;
    steps.push({ index: chosen?.index ?? 0, kind: "sort", target: cell, bin: chosen?.bin ?? null, right, ...base(cell) });
    // Sans but (l'atelier), le trieur range tout, même de travers : l'enfant regarde ses erreurs.
    if (!right && world.goals.length > 0) return result("wrong");
  }
  return result(cells.length > 0 ? "success" : "unfinished");
}

export function run(world: World, parts: readonly Part[], program: readonly Block[]): RunResult {
  if (world.sort) return runSort(world, parts, program);
  const rows = world.rows;
  const has = new Set(parts);
  let at = startOf(world);
  let heading: Dir = world.heading ?? "right";
  let carrying: ItemKind | null = null;
  let lightOn = false;
  let gotStar = false;

  // L'état des cases qui changent : objets encore au sol, dépôts, plantes arrosées.
  const items = new Map<string, ItemKind>();
  for (const [ch, kind] of Object.entries(ITEM_OF)) {
    for (const cell of findChars(rows, ch)) items.set(key(cell), kind);
  }
  const totalItems = items.size;
  let collected = 0;
  const baskets = findChars(rows, "K");
  let delivered = 0;
  const holes = new Set(findChars(rows, "p").map(key));
  const planted = new Set<string>();
  const plants = new Set(findChars(rows, "w").map(key));
  const watered = new Set<string>();
  const targets = findChars(rows, "GH").map(key);

  const steps: Step[] = [];
  const rulesMode = isRules(program);
  let dark = false;
  let motor = false;
  let litByDay = false;
  let energy = world.energy;
  // CM1 : les feux, le compteur, « mon bloc », la vitesse et le temps.
  const fires = new Set(findChars(rows, "x").map(key));
  const burning = new Set(fires);
  let counter = 0;
  let counted = false;
  const myBlock = program.find((block) => block.kind === "define");
  let inMyBlock = false;
  let fast = has.has("engrenage-rapide");
  let time = 0;
  // CM2 : les machines actionnées (une barrière levée laisse passer), le bruit du capteur.
  const machines = findChars(rows, "QC").map(key);
  const operated = new Set<string>();
  let readings = 0;

  let everMet = false;
  const push = (index: number, kind: StepKind, extra: Partial<Step> = {}) => {
    steps.push({
      index,
      kind,
      at,
      heading,
      carrying,
      lightOn,
      ...(rulesMode ? { dark } : {}),
      ...(energy !== undefined ? { energy } : {}),
      ...(world.timeLimit !== undefined ? { time } : {}),
      ...(counted ? { counter } : {}),
      ...(world.gears ? { fast } : {}),
      ...extra,
    });
    if (lightOn && !dark) litByDay = true;
    if (kind !== "sense" && goalsMet()) everMet = true;
    if (steps.length >= MAX_STEPS) throw new Stop("too-long");
  };

  // Sans but (l'atelier libre), rien n'arrête le programme avant sa fin.
  const goalsMet = (): boolean =>
    world.goals.length > 0 &&
    world.goals.every((goal) => {
      switch (goal.kind) {
        case "reach":
          return targets.includes(key(at));
        case "collect":
          return collected === totalItems && totalItems > 0;
        case "deliver":
          return baskets.length > 0 && delivered === totalItems && totalItems > 0;
        case "plant":
          return holes.size > 0 && planted.size === holes.size;
        case "water":
          return plants.size > 0 && watered.size === plants.size;
        case "lightOn":
          return lightOn;
        case "nightLight":
          return lightOn && !litByDay;
        case "reachColor":
          return colorUnder() === goal.color;
        case "nearObstacle":
          return blocked({ row: at.row + DELTA[heading].row, col: at.col + DELTA[heading].col });
        case "extinguish":
          return fires.size > 0 && burning.size === 0;
        case "operate":
          return machines.length > 0 && machines.every((cell) => operated.has(cell));
        case "sort":
          return false;
      }
    });

  const blocked = (cell: Cell): boolean => {
    const ch = charAt(rows, cell);
    if (ch === "B" && operated.has(key(cell))) return false;
    return ch === null || OBSTACLES.has(ch);
  };

  const colorUnder = (): FloorColor | null => {
    const ch = charAt(rows, at);
    return ch && COLORS.has(ch as FloorColor) ? (ch as FloorColor) : null;
  };

  const need = (index: number, part: Part) => {
    if (!has.has(part)) {
      push(index, "no-part", { part });
      throw new Stop("no-part");
    }
  };

  const step = (index: number) => {
    if (world.chain) {
      // La chaîne d'énergie : la batterie fait tourner le moteur, la courroie entraîne les roues.
      need(index, "moteur");
      need(index, "courroie");
    }
    const next = { row: at.row + DELTA[heading].row, col: at.col + DELTA[heading].col };
    if (blocked(next)) {
      push(index, "bump");
      throw new Stop("bump");
    }
    if (world.gears) {
      if (!has.has("engrenage-fort") && !has.has("engrenage-rapide") && !has.has("boite-vitesses")) need(index, "engrenage-fort");
      if (charAt(rows, next) === "h" && fast) {
        // La rampe : un engrenage rapide n'a pas assez de force, le moteur cale.
        push(index, "stall");
        throw new Stop("stall");
      }
    }
    if (energy !== undefined) {
      if (energy <= 0) {
        push(index, "sleep", { part: "batterie" });
        throw new Stop("empty");
      }
      energy -= 1;
    }
    at = next;
    if (world.gears) time += fast ? 1 : 2;
    if (charAt(rows, at) === "*") gotStar = true;
    push(index, "move");
    for (const fire of burning) {
      const [row, col] = fire.split(",").map(Number);
      if (Math.abs(row - at.row) + Math.abs(col - at.col) === 1) {
        // Juste à côté d'un feu : trop chaud. Un pompier s'arrête plus loin.
        push(index, "burn");
        throw new Stop("burn");
      }
    }
    if (world.timeLimit !== undefined && time > world.timeLimit) throw new Stop("late");
  };

  /** Le nombre de cases libres devant le robot, jusqu'au premier obstacle (ou au bord). */
  const distanceAhead = (): number => {
    let free = 0;
    let cell = { row: at.row + DELTA[heading].row, col: at.col + DELTA[heading].col };
    while (!blocked(cell)) {
      free += 1;
      cell = { row: cell.row + DELTA[heading].row, col: cell.col + DELTA[heading].col };
    }
    return free;
  };

  const test = (index: number, cond: Cond): boolean => {
    need(index, sensorFor(cond));
    const ahead = { row: at.row + DELTA[heading].row, col: at.col + DELTA[heading].col };
    const color = colorUnder();
    let value: boolean;
    let reading: number | undefined;
    if (cond.kind === "near") {
      // Le capteur peut être mal réglé (`offset`) ou entendre un faux écho (`noise`).
      const measure = () => {
        const read = world.noise?.includes(readings) ? 0 : distanceAhead() + (world.offset ?? 0);
        readings += 1;
        return read;
      };
      reading = measure();
      // « Deux fois » : quand la mesure dit « près », le robot mesure encore une fois, sans bouger.
      if (cond.twice && reading < cond.cells) reading = measure();
      value = reading < cond.cells;
    } else if (cond.kind === "line") {
      const side = cond.side === "ahead" ? heading : turned(heading, cond.side);
      // La dalle verte d'arrivée fait partie de la ligne.
      const seen = charAt(rows, { row: at.row + DELTA[side].row, col: at.col + DELTA[side].col });
      value = seen === "k" || seen === "v";
    } else if (cond.kind === "obstacleAhead") value = blocked(ahead);
    else if (cond.kind === "freeAhead") value = !blocked(ahead);
    else value = color === cond.color;
    push(index, "sense", { sensed: { cond, value, color }, ...(reading !== undefined ? { reading, readings } : {}) });
    return value;
  };

  let motorRule = -1;
  // Des boucles vides imbriquées (« répète compteur fois » dans lui-même) tournent sans faire
  // un seul pas : on compte aussi les cartes jouées.
  let played = 0;
  const exec = (blocks: readonly Block[], top: number | null) => {
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      if (++played > MAX_PLAYED) throw new Stop("too-long");
      const index = top ?? i;
      const part = partFor(block);
      if (part === "pince" && (carrying === "filet" || (block.kind === "pick" && carrying === null && items.get(key(at)) === "filet"))) {
        // Le filet est trop lourd pour la pince : il faut le levier.
        need(index, "levier");
      } else if (part === "arrosoir" && fires.size > 0 && !plants.has(key(at))) {
        // Le robot pompier : la lance éteint le feu de loin.
        need(index, "lance");
      } else if (part) need(index, part);
      if (part === "pince" && world.heavy && block.kind === "pick" && carrying === null && items.has(key(at))) {
        // La charge est lourde : le ruban adhésif lâche, le renfort tient.
        need(index, "renfort");
      }
      if (part === "pince" && world.chain && block.kind === "pick" && carrying === null && items.get(key(at)) === "seau") {
        // Le seau plein est lourd : un cadre carré se tord, le triangle tient.
        need(index, "cadre-triangle");
      }
      if (part === "lampe" && world.circuit) {
        need(index, "fil-cuivre");
        need(index, "interrupteur");
      }
      switch (block.kind) {
        case "move":
          heading = block.dir;
          step(index);
          break;
        case "forward":
          for (let n = 0; n < (block.n ?? 1); n++) step(index);
          break;
        case "turn":
          heading = turned(heading, block.side);
          push(index, "turn");
          break;
        case "pick": {
          const here = items.get(key(at));
          if (here && carrying === null) {
            items.delete(key(at));
            carrying = here;
            collected += 1;
            push(index, "pick", { target: at });
          } else {
            push(index, "pick-miss");
            if (world.strictHands) throw new Stop("miss");
          }
          break;
        }
        case "drop": {
          const ch = charAt(rows, at);
          if (carrying !== null && ch === "K") {
            carrying = null;
            delivered += 1;
            push(index, "drop", { target: at });
          } else if (carrying === "graine" && ch === "p" && !planted.has(key(at))) {
            carrying = null;
            planted.add(key(at));
            push(index, "drop", { target: at });
          } else {
            push(index, "drop-miss");
            if (world.strictHands) throw new Stop("miss");
          }
          break;
        }
        case "water":
          if (fires.size > 0 && !plants.has(key(at))) {
            // La lance porte à trois cases : elle éteint le premier feu devant, s'il est assez près.
            let cell = at;
            let hit: Cell | null = null;
            for (let d = 1; d <= 3; d++) {
              cell = { row: cell.row + DELTA[heading].row, col: cell.col + DELTA[heading].col };
              if (burning.has(key(cell))) hit = cell;
              if (blocked(cell)) break;
            }
            if (hit) {
              burning.delete(key(hit));
              push(index, "water", { target: hit });
            } else {
              // Arroser dans le vide vide la citerne : il n'en reste plus pour le feu.
              push(index, "water-miss");
              throw new Stop("miss");
            }
          } else if (plants.has(key(at)) && !watered.has(key(at))) {
            watered.add(key(at));
            push(index, "water", { target: at });
          } else {
            push(index, "water-miss");
          }
          break;
        case "light":
          lightOn = block.on;
          push(index, "light");
          break;
        case "repeat":
          for (let n = 0; n < block.times; n++) exec(block.body, index);
          break;
        case "until":
          while (!test(index, block.cond)) exec(block.body, index);
          break;
        case "if":
          if (test(index, block.cond)) exec(block.then, index);
          else exec(block.else ?? [], index);
          break;
        case "charge":
          if (world.night) push(index, "charge-miss");
          else {
            if (world.energy !== undefined) energy = world.energy;
            push(index, "charge");
          }
          break;
        case "count":
          counter += 1;
          counted = true;
          push(index, "count");
          break;
        case "repeatCount": {
          const times = counter;
          for (let n = 0; n < times; n++) exec(block.body, index);
          break;
        }
        case "define":
          // « Mon bloc » ne joue pas là où il est écrit : seulement quand on l'appelle.
          break;
        case "call":
          if (myBlock && myBlock.kind === "define" && !inMyBlock) {
            inMyBlock = true;
            exec(myBlock.body, index);
            inMyBlock = false;
          }
          break;
        case "operate": {
          // La machine devant : il faut le mécanisme qui change le mouvement du moteur pour elle.
          const ahead = { row: at.row + DELTA[heading].row, col: at.col + DELTA[heading].col };
          const machine = charAt(rows, ahead);
          if (machine && MACHINE_PART[machine] && !operated.has(key(ahead))) {
            need(index, MACHINE_PART[machine]);
            operated.add(key(ahead));
            push(index, "operate", { target: ahead });
          } else {
            push(index, "operate-miss");
            throw new Stop("miss");
          }
          break;
        }
        case "example":
          break;
        case "gear":
          fast = block.fast;
          push(index, "gear");
          break;
        case "go":
          motor = true;
          motorRule = index;
          break;
        case "stop":
          motor = false;
          break;
        case "when":
          // Une règle ne se pose pas dans une autre (`parse` les sépare).
          break;
      }
    }
  };

  const holds = (trigger: Trigger, tick: number, wasDark: boolean): boolean => {
    switch (trigger.kind) {
      case "button":
        return (world.taps ?? [0]).includes(tick);
      case "dark":
        return dark && !wasDark;
      case "obstacle":
        return blocked({ row: at.row + DELTA[heading].row, col: at.col + DELTA[heading].col });
      case "color":
        return colorUnder() === trigger.color;
    }
  };

  const senseOf = (trigger: Trigger): Step["sensed"] => {
    if (trigger.kind === "obstacle") return { cond: { kind: "obstacleAhead" }, value: true, color: colorUnder() };
    if (trigger.kind === "color") return { cond: { kind: "onColor", color: trigger.color }, value: true, color: colorUnder() };
    return undefined;
  };

  const snapshot = () =>
    [key(at), heading, carrying ?? "-", lightOn, collected, delivered, planted.size, watered.size, motor].join("|");

  const runRules = () => {
    const rules = program.flatMap((block, index) => (block.kind === "when" ? [{ block, index }] : []));
    const lastMoment = Math.max(0, ...(world.taps ?? [0]), world.darkFrom ?? 0);
    let wasDark = false;
    for (let tick = 0; tick < MAX_TICKS; tick++) {
      dark = world.darkFrom !== undefined && tick >= world.darkFrom;
      const before = snapshot();
      const shown = steps.length;
      let fired: (typeof rules)[number] | null = null;
      for (const rule of rules) {
        const part = triggerPart(rule.block.trigger);
        if (part) need(rule.index, part);
        if (holds(rule.block.trigger, tick, wasDark)) {
          fired = rule;
          break;
        }
      }
      wasDark = dark;
      if (fired) {
        push(fired.index, "rule", { sensed: senseOf(fired.block.trigger) });
        exec(fired.block.body, fired.index);
      }
      if (motor) {
        need(motorRule, "roues");
        step(motorRule);
      }
      if (!motor && tick >= lastMoment && snapshot() === before) return;
      if (steps.length === shown) push(-1, "wait");
    }
    throw new Stop("endless");
  };

  let outcome: Outcome = "unfinished";
  try {
    if (!has.has("pile") && !has.has("batterie")) {
      push(0, "sleep", { part: "pile" });
      throw new Stop("sleep");
    }
    if (rulesMode) runRules();
    else exec(program, null);
    outcome = goalsMet() || world.goals.length === 0 ? "success" : everMet ? "overshoot" : "unfinished";
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.outcome;
  }
  return { steps, outcome, gotStar, blockCount: countBlocks(program) };
}

/** Le chemin du robot en cases, départ compris : l'écran le dessine en fantôme. */
export function pathOf(world: World, result: RunResult): Cell[] {
  const path = [startOf(world)];
  for (const s of result.steps) {
    if (s.kind === "move") path.push(s.at);
  }
  return path;
}
