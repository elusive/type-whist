// Pure Classic Whist game engine. No MobX, no React, no timers.
//
// Rules source: docs/rules/classic-whist.md. Scoring per CONTEXT.md: a team
// scores one point for every trick it won above six; first team to seven
// points wins. Honours and revoke handling are intentionally not implemented
// (see PLAN.md decision 2 and 3).

import {
    Card,
    Suit,
    buildDeck,
    shuffle,
    beats,
} from "./cards";

/* String values are serialized into data-seat attributes in GameView and
   matched by CSS attribute selectors in src/containers/GameView/style.css;
   test/ui/trickSeatSelectors.test.ts guards that contract. */
export enum Seat {
    North = "North",
    East = "East",
    South = "South",
    West = "West",
}

// Play proceeds counter-clockwise ("the deal passes left"), matching the
// glossary: North -> West -> South -> East -> North.
export const PLAY_ORDER: readonly Seat[] = [
    Seat.North,
    Seat.West,
    Seat.South,
    Seat.East,
];

export function seatAfter(seat: Seat): Seat {
    const i = PLAY_ORDER.indexOf(seat);
    return PLAY_ORDER[(i + 1) % PLAY_ORDER.length];
}

export type Team = "NS" | "EW";

export function teamOf(seat: Seat): Team {
    return seat === Seat.North || seat === Seat.South ? "NS" : "EW";
}

export type Phase = "idle" | "playing" | "dealOver" | "gameOver";

export interface TrickPlay {
    readonly seat: Seat;
    readonly card: Card;
}

// The play currently winning among `plays`, or null when there are none.
// Pure so the UI can reuse it for the trick held on screen.
export function winnerOfPlays(
    plays: readonly TrickPlay[],
    trumpSuit: Suit | null
): TrickPlay | null {
    if (plays.length === 0) {
        return null;
    }
    const ledSuit = plays[0].card.suit;
    let winning = plays[0];
    for (const play of plays.slice(1)) {
        if (beats(play.card, winning.card, ledSuit, trumpSuit)) {
            winning = play;
        }
    }
    return winning;
}

export const TARGET_SCORE = 7;
const HAND_SIZE = 13;
const TRICKS_PER_DEAL = 13;

// Points awarded at the end of a deal: one point per trick above six, to the
// team that won more than six tricks. Exactly one team can score per deal.
export function dealPoints(
    tricksWon: Record<Team, number>
): Record<Team, number> {
    return {
        NS: Math.max(0, tricksWon.NS - 6),
        EW: Math.max(0, tricksWon.EW - 6),
    };
}

export class ClassicWhistGame {
    public hands: Record<Seat, Card[]> = {
        North: [],
        East: [],
        South: [],
        West: [],
    };
    public trick: TrickPlay[] = [];
    public trumpCard: Card | null = null;
    public trumpSuit: Suit | null = null;
    public dealer: Seat = Seat.North;
    public leader: Seat = Seat.North;
    public turn: Seat = Seat.North;
    public scores: Record<Team, number> = { NS: 0, EW: 0 };
    public tricksWon: Record<Team, number> = { NS: 0, EW: 0 };
    public lastTrickWinner: Seat | null = null;
    public dealNumber = 0;
    public phase: Phase = "idle";
    public winner: Team | null = null;

    private readonly rng: () => number;

    constructor(rng: () => number = Math.random) {
        this.rng = rng;
    }

    // Starts a brand new game: scores reset, dealer chosen at random.
    public startGame(): void {
        this.scores = { NS: 0, EW: 0 };
        this.winner = null;
        this.dealNumber = 0;
        this.dealer = PLAY_ORDER[Math.floor(this.rng() * PLAY_ORDER.length)];
        this.deal();
    }

    // Begins the next deal after the previous one is over. The deal passes
    // left (counter-clockwise) from the current dealer.
    public nextDeal(): void {
        if (this.phase !== "dealOver") {
            throw new Error("nextDeal is only allowed when the deal is over");
        }
        this.dealer = seatAfter(this.dealer);
        this.deal();
    }

    private deal(): void {
        const deck = shuffle(buildDeck(), this.rng);

        // The bottom card of the shuffled pack is turned up to determine
        // trumps. It stays on the table for display and is dealt out as part
        // of the 52 cards (13 each leaves nothing else over).
        const trumpCard = deck[deck.length - 1];
        this.trumpCard = trumpCard;
        this.trumpSuit = trumpCard.suit;

        for (const seat of PLAY_ORDER) {
            this.hands[seat] = [];
        }

        // Deal 13 cards to each player, starting with the player to the
        // dealer's left, one round at a time.
        const start = seatAfter(this.dealer);
        const order: Seat[] = [
            start,
            seatAfter(start),
            seatAfter(seatAfter(start)),
            seatAfter(seatAfter(seatAfter(start))),
        ];
        let cursor = 0;
        for (let round = 0; round < HAND_SIZE; round++) {
            for (const seat of order) {
                this.hands[seat].push(deck[cursor++]);
            }
        }

        this.trick = [];
        this.tricksWon = { NS: 0, EW: 0 };
        this.lastTrickWinner = null;
        this.dealNumber += 1;
        this.leader = seatAfter(this.dealer);
        this.turn = this.leader;
        this.phase = "playing";
    }

    // The cards `seat` is allowed to play right now. Empty unless it is that
    // seat's turn and the game is in progress.
    public legalMoves(seat: Seat): Card[] {
        if (this.phase !== "playing" || seat !== this.turn) {
            return [];
        }
        const hand = this.hands[seat];
        if (this.trick.length === 0) {
            return hand.slice();
        }
        const ledSuit = this.trick[0].card.suit;
        const follows = hand.filter((c) => c.suit === ledSuit);
        return follows.length > 0 ? follows : hand.slice();
    }

    // Plays `card` for `seat`. Throws if the move is illegal (out of turn,
    // not in hand, or fails to follow suit when able).
    public play(seat: Seat, card: Card): void {
        if (this.phase !== "playing") {
            throw new Error("cannot play: the game is not in progress");
        }
        if (seat !== this.turn) {
            throw new Error("cannot play: it is not this seat's turn");
        }
        const legal = this.legalMoves(seat);
        const match = legal.find(
            (c) => c.suit === card.suit && c.rank === card.rank
        );
        if (!match) {
            throw new Error("cannot play: illegal card");
        }
        this.hands[seat] = this.hands[seat].filter(
            (c) => !(c.suit === card.suit && c.rank === card.rank)
        );
        this.trick.push({ seat, card: match });
        if (this.trick.length === 4) {
            this.resolveTrick();
        } else {
            this.turn = seatAfter(seat);
        }
    }

    // The card currently winning the trick, or null if no cards have been
    // played yet.
    public trickWinnerCard(): Card | null {
        const winning = winnerOfPlays(this.trick, this.trumpSuit);
        return winning === null ? null : winning.card;
    }

    private resolveTrick(): void {
        const winning = winnerOfPlays(this.trick, this.trumpSuit);
        if (winning === null) {
            return; // Unreachable: only called with a full trick.
        }
        this.lastTrickWinner = winning.seat;
        this.tricksWon[teamOf(winning.seat)] += 1;
        this.leader = winning.seat;
        this.turn = winning.seat;
        this.trick = [];

        const handsEmpty = PLAY_ORDER.every(
            (s) => this.hands[s].length === 0
        );
        if (handsEmpty) {
            this.finishDeal();
        }
    }

    private finishDeal(): void {
        const points = dealPoints(this.tricksWon);
        this.scores = {
            NS: this.scores.NS + points.NS,
            EW: this.scores.EW + points.EW,
        };
        if (this.scores.NS >= TARGET_SCORE) {
            this.winner = "NS";
            this.phase = "gameOver";
        } else if (this.scores.EW >= TARGET_SCORE) {
            this.winner = "EW";
            this.phase = "gameOver";
        } else {
            this.phase = "dealOver";
        }
    }

    // Number of tricks played so far in the current deal (for display).
    public tricksPlayed(): number {
        return this.tricksWon.NS + this.tricksWon.EW;
    }

    public trickCount(): number {
        return TRICKS_PER_DEAL;
    }
}