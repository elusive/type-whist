// Thin MobX store wrapping the pure Classic Whist engine.
//
// The engine (src/engine) has no framework dependencies; this store adds
// observability plus the pacing rules from PLAN.md decision 8: computers play
// after a short delay, a completed trick is held on the table briefly, and
// deals chain automatically until a team reaches the target score.

import { action, computed, observable } from "mobx";
import {
    ClassicWhistGame,
    Phase,
    Seat,
    Team,
    TrickPlay,
    winnerOfPlays,
} from "../engine/game";
import { Card, Suit } from "../engine/cards";
import { chooseAiCard } from "../engine/ai";

const COMPUTER_MOVE_DELAY_MS = 700;
const TRICK_HOLD_DELAY_MS = 800;
const NEXT_DEAL_DELAY_MS = 1200;

export class GameStore {
    public readonly game = new ClassicWhistGame();

    // Bumped after every engine mutation so MobX observers re-render.
    @observable
    private revision = 0;

    // Mirror of the in-progress trick, kept on screen for a moment after the
    // trick is complete (the engine clears its own trick immediately).
    @observable
    public displayTrick: TrickPlay[] = [];

    private timers: number[] = [];

    private bump(): void {
        this.revision += 1;
    }

    private scheduleTimer(fn: () => void, delayMs: number): void {
        const id = window.setTimeout(fn, delayMs);
        this.timers.push(id);
    }

    private clearTimers(): void {
        for (const id of this.timers) {
            window.clearTimeout(id);
        }
        this.timers = [];
    }

    // ----- observable views of engine state -----

    @computed
    get phase(): Phase {
        this.revision;
        return this.game.phase;
    }

    @computed
    get hands(): Record<Seat, Card[]> {
        this.revision;
        return this.game.hands;
    }

    @computed
    get trick(): TrickPlay[] {
        this.revision;
        return this.game.trick;
    }

    @computed
    get trumpSuit(): Suit | null {
        this.revision;
        return this.game.trumpSuit;
    }

    @computed
    get trumpCard(): Card | null {
        this.revision;
        return this.game.trumpCard;
    }

    @computed
    get dealer(): Seat {
        this.revision;
        return this.game.dealer;
    }

    @computed
    get leader(): Seat {
        this.revision;
        return this.game.leader;
    }

    @computed
    get turn(): Seat {
        this.revision;
        return this.game.turn;
    }

    @computed
    get scores(): Record<Team, number> {
        this.revision;
        return this.game.scores;
    }

    @computed
    get tricksWon(): Record<Team, number> {
        this.revision;
        return this.game.tricksWon;
    }

    @computed
    get dealNumber(): number {
        this.revision;
        return this.game.dealNumber;
    }

    @computed
    get winner(): Team | null {
        this.revision;
        return this.game.winner;
    }

    @computed
    get lastTrickWinner(): Seat | null {
        this.revision;
        return this.game.lastTrickWinner;
    }

    // The winning play of the trick currently held on screen, once all four
    // cards are down; used to highlight who took the trick.
    @computed
    get displayTrickWinner(): TrickPlay | null {
        this.revision;
        if (this.displayTrick.length !== 4) {
            return null;
        }
        return winnerOfPlays(this.displayTrick, this.game.trumpSuit);
    }

    // ----- actions -----

    @action
    public startGame(): void {
        this.clearTimers();
        this.displayTrick = [];
        this.game.startGame();
        this.bump();
        this.scheduleNext();
    }

    @action
    public playAgain(): void {
        this.startGame();
    }

    // The human is always South. Plays a card if the move is legal; illegal
    // clicks are ignored (PLAN.md decision 3: no revokes, no illegal plays).
    @action
    public playHuman(card: Card): void {
        if (this.game.phase !== "playing" || this.game.turn !== Seat.South) {
            return;
        }
        const legal = this.game.legalMoves(Seat.South);
        const match = legal.find(
            (c) => c.suit === card.suit && c.rank === card.rank
        );
        if (!match) {
            return;
        }
        this.applyPlay(Seat.South, match);
    }

    @computed
    get humanLegalMoves(): Card[] {
        this.revision;
        return this.game.legalMoves(Seat.South);
    }

    private applyPlay(seat: Seat, card: Card): void {
        const trickCompletes = this.game.trick.length === 3;
        this.game.play(seat, card);
        this.displayTrick = this.displayTrick.concat([{ seat, card }]);
        this.bump();

        if (trickCompletes) {
            // Hold the completed trick on the table, then continue.
            this.scheduleTimer(() => {
                this.displayTrick = [];
                this.bump();
                this.scheduleNext();
            }, TRICK_HOLD_DELAY_MS);
        } else {
            this.scheduleNext();
        }
    }

    private scheduleNext(): void {
        if (this.game.phase === "dealOver") {
            this.scheduleTimer(() => {
                this.game.nextDeal();
                this.bump();
                this.scheduleNext();
            }, NEXT_DEAL_DELAY_MS);
            return;
        }
        if (this.game.phase !== "playing") {
            return; // gameOver (or idle): wait for the user.
        }
        if (this.game.turn !== Seat.South) {
            this.scheduleTimer(() => this.computerMove(), COMPUTER_MOVE_DELAY_MS);
        }
    }

    private computerMove(): void {
        if (this.game.phase !== "playing") {
            return;
        }
        const seat = this.game.turn;
        const card = chooseAiCard(this.game, seat);
        this.applyPlay(seat, card);
    }
}

export default GameStore;