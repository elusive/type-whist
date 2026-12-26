// Deterministic computer-player heuristics for Classic Whist. Pure functions
// over the engine state — no randomness, no lookahead.
//
// Heuristics (PLAN.md decision 7):
// - Follow suit when able to.
// - When able to win the trick, play the lowest winning card.
// - Otherwise play the lowest card of the led suit.
// - When void: discard the lowest non-trump, unless a trump can win the
//   trick (then play the lowest winning trump); if holding only trump, play
//   the lowest trump.
// - When leading: play the lowest card of the longest suit.

import { Card, SUITS, rankValue } from "./cards";
import { ClassicWhistGame, Seat } from "./game";

function lowest(cards: readonly Card[]): Card {
    return cards.reduce((best, c) =>
        rankValue(c.rank) < rankValue(best.rank) ? c : best
    );
}

export function chooseAiCard(game: ClassicWhistGame, seat: Seat): Card {
    const legal = game.legalMoves(seat);
    if (legal.length === 0) {
        throw new Error("no legal moves for the computer player");
    }

    if (game.trick.length === 0) {
        // Leading: lowest card of the longest suit. Ties broken by suit
        // order, then by rank — fully deterministic.
        let bestSuit = SUITS[0];
        let bestLen = -1;
        for (const suit of SUITS) {
            const len = game.hands[seat].filter((c) => c.suit === suit).length;
            if (len > bestLen) {
                bestLen = len;
                bestSuit = suit;
            }
        }
        return lowest(legal.filter((c) => c.suit === bestSuit));
    }

    const ledSuit = game.trick[0].card.suit;
    const winningCard = game.trickWinnerCard();

    if (winningCard !== null) {
        const winners = legal.filter((c) =>
            // A card wins the trick if it beats the current winner.
            c.suit === ledSuit
                ? beatsInTrick(c, winningCard, ledSuit, game.trumpSuit)
                : game.trumpSuit !== null && c.suit === game.trumpSuit &&
                  beatsInTrick(c, winningCard, ledSuit, game.trumpSuit)
        );
        if (winners.length > 0) {
            return lowest(winners);
        }
    }

    const followsLed = legal.some((c) => c.suit === ledSuit);
    if (!followsLed) {
        // Void in the led suit: preserve trump by discarding the lowest
        // non-trump card.
        const nonTrumps = legal.filter((c) => c.suit !== game.trumpSuit);
        if (nonTrumps.length > 0) {
            return lowest(nonTrumps);
        }
    }

    return lowest(legal);
}

function beatsInTrick(
    a: Card,
    b: Card,
    ledSuit: Card["suit"],
    trumpSuit: Card["suit"] | null
): boolean {
    const aTrump = trumpSuit !== null && a.suit === trumpSuit;
    const bTrump = trumpSuit !== null && b.suit === trumpSuit;
    if (aTrump !== bTrump) {
        return aTrump;
    }
    if (a.suit === b.suit) {
        return rankValue(a.rank) > rankValue(b.rank);
    }
    return false;
}