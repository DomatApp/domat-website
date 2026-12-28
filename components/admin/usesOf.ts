import type { GameContent } from "@/lib/school/game";

/** Skąd uczeń może mieć przebranie albo motyw. */
export function usesOf(draft: GameContent, id: string): string[] {
  const item = draft.shop.find((entry) => entry.id === id);
  return [
    ...(item ? [item.lastDay ? "oferta sezonowa" : "sklep"] : []),
    ...draft.seasons.filter((season) => season.rewards.some((reward) => reward.id === id)).map((season) => `nagroda: ${season.name}`),
  ];
}
