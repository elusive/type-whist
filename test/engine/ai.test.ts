import { expect } from "chai";
import { ClassicWhistGame, Seat } from "../../src/engine/game";
import { Card, Suit } from "../../src/engine/cards";
import { chooseAiCard } from "../../src/engine/ai";

function mulberry32(seed: number): () => number {
    let a = seed;
    return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function card(suit: Suit, rank: Card["rank"]): Card {
    return { suit, rank };
}

function riggedGame(): ClassicWhistGame {
    const game = new ClassicWhistGame(mulberry32(11));
    game.startGame();
    game.phase = "playing";
    game.trick = [];
    game.trumpSuit = "Spades";
    return game;
}

describe("engine/ai", () => {
    it("should lead the lowest card of its longest suit", () => {
        const game = riggedGame();
        game.hands[Seat.North] = [
            card("Clubs", "2"),
            card("Clubs", "9"),
            card("Clubs", "K"),
            card("Spades", "A"),
        ];
        game.turn = Seat.North;
        game.leader = Seat.North;
        expect(chooseAiCard(game, Seat.North)).to.deep.equal(
            card("Clubs", "2")
        );
    });

    it("should play the lowest card that wins the trick", () => {
        const game = riggedGame();
        game.hands[Seat.South] = [
            card("Hearts", "6"),
            card("Hearts", "9"),
            card("Clubs", "2"),
        ];
        game.trick = [{ seat: Seat.East, card: card("Hearts", "5") }];
        game.turn = Seat.South;
        expect(chooseAiCard(game, Seat.South)).to.deep.equal(
            card("Hearts", "6")
        );
    });

    it("should play the lowest of the led suit when it cannot win", () => {
        const game = riggedGame();
        game.hands[Seat.South] = [
            card("Hearts", "6"),
            card("Hearts", "9"),
            card("Clubs", "2"),
        ];
        game.trick = [{ seat: Seat.East, card: card("Hearts", "A") }];
        game.turn = Seat.South;
        expect(chooseAiCard(game, Seat.South)).to.deep.equal(
            card("Hearts", "6")
        );
    });

    it("should discard the lowest non-trump when void and unable to win with trump", () => {
        const game = riggedGame();
        game.hands[Seat.South] = [
            card("Clubs", "2"),
            card("Clubs", "8"),
            card("Spades", "3"),
        ];
        game.trick = [
            { seat: Seat.East, card: card("Hearts", "10") },
            { seat: Seat.West, card: card("Spades", "A") },
        ];
        game.turn = Seat.South;
        expect(chooseAiCard(game, Seat.South)).to.deep.equal(
            card("Clubs", "2")
        );
    });

    it("should play a winning trump when void in the led suit", () => {
        const game = riggedGame();
        game.hands[Seat.South] = [card("Clubs", "2"), card("Spades", "4")];
        game.trick = [{ seat: Seat.East, card: card("Hearts", "10") }];
        game.turn = Seat.South;
        expect(chooseAiCard(game, Seat.South)).to.deep.equal(
            card("Spades", "4")
        );
    });

    it("should play its lowest trump when void and holding only trump", () => {
        const game = riggedGame();
        game.hands[Seat.South] = [card("Spades", "3"), card("Spades", "5")];
        game.trick = [
            { seat: Seat.East, card: card("Hearts", "10") },
            { seat: Seat.West, card: card("Spades", "A") },
        ];
        game.turn = Seat.South;
        expect(chooseAiCard(game, Seat.South)).to.deep.equal(
            card("Spades", "3")
        );
    });
});