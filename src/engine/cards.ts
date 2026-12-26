// Pure card primitives for Classic Whist. No MobX, no React, no side effects.

export type Suit = "Clubs" | "Diamonds" | "Hearts" | "Spades";

export type Rank =
    | "A"
    | "2"
    | "3"
    | "4"
    | "5"
    | "6"
    | "7"
    | "8"
    | "9"
    | "10"
    | "J"
    | "Q"
    | "K";

export interface Card {
    readonly suit: Suit;
    readonly rank: Rank;
}

export const SUITS: readonly Suit[] = [
    "Clubs",
    "Diamonds",
    "Hearts",
    "Spades",
];

export const RANKS: readonly Rank[] = [
    "A",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "J",
    "Q",
    "K",
];

// Ace is always high in classic whist.
export function rankValue(rank: Rank): number {
    if (rank === "A") {
        return 14;
    }
    return RANKS.indexOf(rank) + 1;
}

export function buildDeck(): Card[] {
    const deck: Card[] = [];
    for (const suit of SUITS) {
        for (const rank of RANKS) {
            deck.push({ suit, rank });
        }
    }
    return deck;
}

// Fisher-Yates. Returns a new array; the input is not mutated.
export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
    }
    return out;
}

export function cardKey(card: Card): string {
    return `${card.suit}-${card.rank}`;
}

// Does card `a` beat card `b` in a trick whose led suit is `ledSuit` and
// whose trump suit is `trumpSuit`?
export function beats(
    a: Card,
    b: Card,
    ledSuit: Suit,
    trumpSuit: Suit | null
): boolean {
    const aTrump = trumpSuit !== null && a.suit === trumpSuit;
    const bTrump = trumpSuit !== null && b.suit === trumpSuit;
    if (aTrump !== bTrump) {
        return aTrump;
    }
    if (a.suit === b.suit) {
        return rankValue(a.rank) > rankValue(b.rank);
    }
    // Neither card is trump and they are different suits: only the led suit
    // can win a trick.
    return false;
}