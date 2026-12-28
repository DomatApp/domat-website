/** Karnet i Arena w panelu admina (EduBackend, Domain/Pass/GameContent.cs). Zasady sprawdza serwer przy zapisie. */

export type QuestKind = "Practice" | "Review" | "Drill" | "Arena" | "MasterSkill" | "FinishTopic";
export type RewardPlace = "Icing" | "Eyes" | "Mouth" | "Neck" | "Head" | "Hair" | "Theme" | "Title" | "Attack" | "Character" | "Sprinkles";

export interface Quest {
  kind: QuestKind;
  isBig: boolean;
  goal: number;
  points: number;
  title: string | null;
}

export interface Reward {
  id: string;
  level: number;
  name: string;
  place: RewardPlace;
  /** Nieużywane: nazwa i kolor są przy przebraniu, motywie, ataku i postaci. */
  color?: string | null;
  /** Ile posypki, tylko dla „Sprinkles”. */
  amount?: number | null;
}

export interface Season {
  id: number;
  name: string;
  startsOn: string;
  quests: Quest[];
  rewards: Reward[];
  /** Posypka za każdy poziom, oprócz tej z nagród. */
  sprinklesPerLevel: number;
}

export interface Attack {
  id: string;
  name: string;
  multiplier: number;
  energy: number;
  task: "Normal" | "Hard";
  ability: "None" | "BreakShield" | "RaiseShield" | "Heal";
  abilityPower: number;
  effect: "Punch" | "Rain";
}

export interface Character {
  id: string;
  name: string;
  color: string;
  maxHp: number;
  attack: number;
  attacksPerSecond: number;
  energyPerAttack: number;
  shield: number;
  ultraIds: string[];
  /** Mają ją wszyscy, choć nie jest pierwsza. Starszy serwer tego nie przysyła. */
  isForEveryone?: boolean;
  /** Nie pasuje do niej żadna polewa. */
  noIcing?: boolean;
  /** Przebrania, które do niej nie pasują. */
  unfitIds?: string[] | null;
}

/** Coś do założenia albo tytuł. */
export interface Outfit {
  id: string;
  name: string;
  place: OutfitPlace;
  /** Tylko polewa. */
  color: string | null;
  /** Wgrany plik; bez niego przebranie rysuje aplikacja. */
  image: string | null;
}

/** Miejsca przebrań w kolejności z panelu. */
export const PLACES = {
  Icing: "Polewa", Head: "Czapka", Hair: "Włosy", Eyes: "Okulary / oczy", Neck: "Dodatek na szyję", Mouth: "Dodatek pod nosem", Title: "Tytuł w Arenie",
} as const;
export type OutfitPlace = keyof typeof PLACES;

export const BACKDROPS = {
  None: "Bez ruchu", Stars: "Gwiazdy i księżyc", Sprinkles: "Spadająca posypka", Bubbles: "Bąbelki i fale", Fireworks: "Fajerwerki z napisem 2027", Snow: "Śnieg i lampki",
} as const;

/** Motyw aplikacji. */
export interface Theme {
  id: string;
  name: string;
  /** Tło w ciemnym i jasnym wyglądzie. */
  dark: string;
  light: string;
  /** Ramki i przyciski; pusta lista to zwykłe kolory aplikacji. */
  colors: string[];
  backdrop: keyof typeof BACKDROPS;
  music: string | null;
}

export interface ShopItem {
  id: string;
  price: number;
  /** Ostatni dzień oferty sezonowej. */
  lastDay: string | null;
}

export interface GameContent {
  attacks: Attack[];
  /** Pierwszą i te z `isForEveryone` mają wszyscy, pozostałe trzeba zdobyć w karnecie. */
  characters: Character[];
  seasons: Season[];
  outfits: Outfit[];
  themes: Theme[];
  shop: ShopItem[];
  /** Które dodatki z kodu serwera już tu trafiły. Odsyłane bez zmian. */
  revision: number;
}

export interface GameResponse {
  version: number;
  today: string;
  startedSeasons: number;
  content: GameContent;
}

export interface BalanceRow {
  id: string;
  name: string;
  place: "Attack" | "Character";
  percent: number;
  isFair: boolean;
}

export const MAX_LEVEL = 20;
export const MAX_SPRINKLES = 1000;

/** Zadania, które serwer umie policzyć. Klucz: rodzaj i to, czy zadanie jest duże. */
export const QUESTS: Record<string, { kind: QuestKind; isBig: boolean; label: string; hint: string; goal: number; points: number; ownTitle: boolean }> = {
  practice: { kind: "Practice", isBig: false, label: "Dobre odpowiedzi", hint: "Zadania w „Ćwicz”, z dowolnego działu", goal: 8, points: 5, ownTitle: true },
  review: { kind: "Review", isBig: false, label: "Powtórka działu z ostatnim błędem", hint: "Dla ucznia z brakami; dział wybiera się sam", goal: 5, points: 5, ownTitle: false },
  drill: { kind: "Drill", isBig: false, label: "Tabliczka i rachunki", hint: "Dobre odpowiedzi w ukończonych ćwiczeniach", goal: 15, points: 5, ownTitle: true },
  arena: { kind: "Arena", isBig: false, label: "Dobre odpowiedzi w Arenie", hint: "Liczą się też w przegranej walce", goal: 3, points: 5, ownTitle: true },
  master: { kind: "MasterSkill", isBig: true, label: "Duże: opanuj umiejętność", hint: "Dla ucznia z brakami; umiejętność wybiera się sama", goal: 1, points: 20, ownTitle: false },
  topic: { kind: "FinishTopic", isBig: true, label: "Duże: zalicz temat", hint: "Dowolny temat z klasy ucznia", goal: 1, points: 20, ownTitle: true },
  practiceBig: { kind: "Practice", isBig: true, label: "Duże: dobre odpowiedzi", hint: "Gdy uczeń zaliczył już wszystkie tematy", goal: 40, points: 20, ownTitle: true },
};

export const questType = (quest: Quest) =>
  Object.values(QUESTS).find((type) => type.kind === quest.kind && type.isBig === quest.isBig)!;

/** Identyfikator z nazwy, inny niż wszystkie zajęte. Potem się nie zmienia, bo uczniowie mają go zapisany. */
export function newId(name: string, taken: string[]): string {
  const base = name.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").slice(0, 30).replace(/^-|-$/g, "") || "nowy";
  for (let i = 1; ; i++) {
    const id = i === 1 ? base : `${base}-${i}`;
    if (!taken.includes(id)) return id;
  }
}

export const nextDay = (day: string, days = 1) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/** Co można nadać uczniowi (EduBackend, Infrastructure/Admin/GrantService.cs). */
export type GrantKind = "Sprinkles" | "PassLevel" | "Streak" | "Wearable" | "Character" | "Attack";

export interface LearnerAccount {
  id: string;
  email: string | null;
  username: string | null;
  sprinkles: number;
  season: string;
  level: number;
  maxLevel: number;
  streak: number;
  items: { kind: GrantKind; id: string; name: string; place: OutfitPlace | "Theme" | null; isOwned: boolean }[];
  /** Od najnowszego, także cofnięte. */
  grants: {
    id: number;
    kind: GrantKind;
    name: string | null;
    amount: number;
    givenBy: string | null;
    givenAt: string;
    revokedBy: string | null;
    revokedAt: string | null;
  }[];
}
