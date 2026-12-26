import { expect } from "chai";
import {
    ClassicWhistGame,
    Seat,
    PLAY_ORDER,
    seatAfter,
    teamOf,
    dealPoints,
    TARGET_SCORE,
} from "../../src/engine/game";
import { Card, Suit, cardKey } from "../../src/engine/cards";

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

describe("engine/game", () => {
    describe("seat helpers", () => {
        it("should rotate seats counter-clockwise (deal passes left)", () => {
            expect(seatAfter(Seat.North)).to.equal(Seat.West);
            expect(seatAfter(Seat.West)).to.equal(Seat.South);
            expect(seatAfter(Seat.South)).to.equal(Seat.East);
            expect(seatAfter(Seat.East)).to.equal(Seat.North);
        });

        it("should map seats to teams", () => {
            expect(teamOf(Seat.North)).to.equal("NS");
            expect(teamOf(Seat.South)).to.equal("NS");
            expect(teamOf(Seat.East)).to.equal("EW");
            expect(teamOf(Seat.West)).to.equal("EW");
        });
    });

    describe("dealPoints", () => {
        it("should score tricks above six for the winning team only", () => {
            expect(dealPoints({ NS: 9, EW: 4 })).to.deep.equal({ NS: 3, EW: 0 });
            expect(dealPoints({ NS: 7, EW: 6 })).to.deep.equal({ NS: 1, EW: 0 });
            expect(dealPoints({ NS: 6, EW: 7 })).to.deep.equal({ NS: 0, EW: 1 });
            expect(dealPoints({ NS: 5, EW: 8 })).to.deep.equal({ NS: 0, EW: 2 });
            expect(dealPoints({ NS: 6, EW: 7 })).to.not.deep.equal({
                NS: 0,
                EW: 0,
            });
        });
    });

    describe("startGame", () => {
        it("should deal 13 cards to each seat and set up the first deal", () => {
            const game = new ClassicWhistGame(mulberry32(1));
            game.startGame();

            expect(game.dealNumber).to.equal(1);
            expect(game.phase).to.equal("playing");
            expect(game.scores).to.deep.equal({ NS: 0, EW: 0 });
            for (const seat of PLAY_ORDER) {
                expect(game.hands[seat]).to.have.lengthOf(13);
            }
            const allKeys: string[] = [];
            for (const s of PLAY_ORDER) {
                for (const c of game.hands[s]) {
                    allKeys.push(cardKey(c));
                }
            }
            expect(new Set(allKeys).size).to.equal(52);
        });

        it("should turn a trump card and set the trump suit", () => {
            const game = new ClassicWhistGame(mulberry32(2));
            game.startGame();
            expect(game.trumpCard).to.not.be.null;
            expect(game.trumpSuit).to.equal(game.trumpCard!.suit);
        });

        it("should pick a random dealer and let the dealer's left lead", () => {
            const game = new ClassicWhistGame(mulberry32(3));
            game.startGame();
            expect(PLAY_ORDER).to.include(game.dealer);
            expect(game.leader).to.equal(seatAfter(game.dealer));
            expect(game.turn).to.equal(game.leader);
        });
    });

    describe("legalMoves", () => {
        function riggedGame(): ClassicWhistGame {
            const game = new ClassicWhistGame(mulberry32(4));
            game.startGame();
            game.hands = {
                North: [card("Hearts", "A"), card("Clubs", "2")],
                East: [card("Hearts", "K"), card("Clubs", "3")],
                South: [card("Hearts", "Q"), card("Diamonds", "4")],
                West: [card("Spades", "5"), card("Diamonds", "6")],
            };
            game.trumpSuit = "Spades";
            game.trick = [];
            game.phase = "playing";
            game.turn = Seat.North;
            game.leader = Seat.North;
            return game;
        }

        it("should allow any card when leading", () => {
            const game = riggedGame();
            expect(game.legalMoves(Seat.North)).to.have.lengthOf(2);
        });

        it("should require following suit when possible", () => {
            const game = riggedGame();
            game.trick = [{ seat: Seat.East, card: card("Hearts", "K") }];
            game.turn = Seat.South;
            const moves = game.legalMoves(Seat.South);
            expect(moves).to.have.lengthOf(1);
            expect(moves[0]).to.deep.equal(card("Hearts", "Q"));
        });

        it("should allow any card when void in the led suit", () => {
            const game = riggedGame();
            game.trick = [{ seat: Seat.East, card: card("Hearts", "K") }];
            game.turn = Seat.West;
            expect(game.legalMoves(Seat.West)).to.have.lengthOf(2);
        });

        it("should return no moves when it is not the seat's turn", () => {
            const game = riggedGame();
            expect(game.legalMoves(Seat.East)).to.have.lengthOf(0);
        });
    });

    describe("play", () => {
        function riggedGame(): ClassicWhistGame {
            const game = new ClassicWhistGame(mulberry32(5));
            game.startGame();
            game.hands = {
                North: [card("Hearts", "A")],
                East: [card("Hearts", "K")],
                South: [card("Hearts", "Q")],
                West: [card("Hearts", "J")],
            };
            game.trumpSuit = "Spades";
            game.trick = [];
            game.phase = "playing";
            game.turn = Seat.North;
            game.leader = Seat.North;
            return game;
        }

        it("should advance the turn counter-clockwise after each play", () => {
            const game = riggedGame();
            game.play(Seat.North, card("Hearts", "A"));
            expect(game.turn).to.equal(Seat.West);
            game.play(Seat.West, card("Hearts", "J"));
            expect(game.turn).to.equal(Seat.South);
        });

        it("should reject an illegal card (not following suit)", () => {
            const game = riggedGame();
            game.play(Seat.North, card("Hearts", "A"));
            expect(() =>
                game.play(Seat.West, card("Spades", "2"))
            ).to.throw();
        });

        it("should reject a play out of turn", () => {
            const game = riggedGame();
            expect(() => game.play(Seat.East, card("Hearts", "K"))).to.throw();
        });

        it("should reject playing a card not in hand", () => {
            const game = riggedGame();
            expect(() =>
                game.play(Seat.North, card("Diamonds", "2"))
            ).to.throw();
        });
    });

    describe("trick resolution", () => {
        it("should award the trick to the highest trump", () => {
            const game = new ClassicWhistGame(mulberry32(6));
            game.startGame();
            game.hands = {
                North: [card("Hearts", "A")],
                East: [card("Spades", "2")],
                South: [card("Hearts", "K")],
                West: [card("Hearts", "Q")],
            };
            game.trumpSuit = "Spades";
            game.trick = [];
            game.phase = "playing";
            game.turn = Seat.North;
            game.leader = Seat.North;

            game.play(Seat.North, card("Hearts", "A"));
            game.play(Seat.West, card("Hearts", "Q"));
            game.play(Seat.South, card("Hearts", "K"));
            game.play(Seat.East, card("Spades", "2"));

            expect(game.tricksWon).to.deep.equal({ NS: 0, EW: 1 });
            expect(game.leader).to.equal(Seat.East);
            expect(game.trick).to.have.lengthOf(0);
        });

        it("should award the trick to the highest card of the led suit", () => {
            const game = new ClassicWhistGame(mulberry32(7));
            game.startGame();
            game.hands = {
                North: [card("Hearts", "A")],
                East: [card("Hearts", "K")],
                South: [card("Hearts", "Q")],
                West: [card("Hearts", "J")],
            };
            game.trumpSuit = "Spades";
            game.trick = [];
            game.phase = "playing";
            game.turn = Seat.North;
            game.leader = Seat.North;

            game.play(Seat.North, card("Hearts", "A"));
            game.play(Seat.West, card("Hearts", "J"));
            game.play(Seat.South, card("Hearts", "Q"));
            game.play(Seat.East, card("Hearts", "K"));

            expect(game.tricksWon).to.deep.equal({ NS: 1, EW: 0 });
            expect(game.leader).to.equal(Seat.North);
        });

        it("should record the last trick's winner and reset it on the next deal", () => {
            const game = new ClassicWhistGame(mulberry32(9));
            game.startGame();
            game.hands = {
                North: [card("Hearts", "A")],
                East: [card("Hearts", "K")],
                South: [card("Hearts", "Q")],
                West: [card("Hearts", "J")],
            };
            game.trumpSuit = "Spades";
            game.trick = [];
            game.phase = "playing";
            game.turn = Seat.North;
            game.leader = Seat.North;

            game.play(Seat.North, card("Hearts", "A"));
            game.play(Seat.West, card("Hearts", "J"));
            game.play(Seat.South, card("Hearts", "Q"));
            game.play(Seat.East, card("Hearts", "K"));

            expect(game.lastTrickWinner).to.equal(Seat.North);

            game.nextDeal();
            expect(game.lastTrickWinner).to.equal(null);
        });
    });

    describe("full deal and game over", () => {
        it("should play 13 tricks, score above six, and end the game at 7", () => {
            const game = new ClassicWhistGame(mulberry32(8));
            game.startGame();

            // Rig: North holds all 13 spades; trump is spades, so North wins
            // every trick it leads. East is the dealer so North leads first.
            const spades: Card[] = (
                [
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
                ] as Card["rank"][]
            ).map((rank) => card("Spades", rank));
            const others = [
                "Clubs",
                "Diamonds",
                "Hearts",
            ] as Suit[];
            const rest: Card[] = [];
            for (const suit of others) {
                for (const rank of [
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
                ] as Card["rank"][]) {
                    rest.push(card(suit, rank));
                }
            }
            game.hands = {
                North: spades,
                East: rest.slice(0, 13),
                South: rest.slice(13, 26),
                West: rest.slice(26, 39),
            };
            game.trumpSuit = "Spades";
            game.trumpCard = card("Spades", "A");
            game.dealer = Seat.East;
            game.leader = Seat.North;
            game.turn = Seat.North;
            game.trick = [];
            game.phase = "playing";

            let guard = 0;
            while (game.phase === "playing" && guard++ < 100) {
                const seat = game.turn;
                const moves = game.legalMoves(seat);
                game.play(seat, moves[0]);
            }

            expect(game.tricksWon).to.deep.equal({ NS: 13, EW: 0 });
            expect(game.scores).to.deep.equal({ NS: 7, EW: 0 });
            expect(game.phase).to.equal("gameOver");
            expect(game.winner).to.equal("NS");
            expect(TARGET_SCORE).to.equal(7);
        });
    });

    describe("nextDeal", () => {
        it("should pass the dealer left and redeal", () => {
            const game = new ClassicWhistGame(mulberry32(9));
            game.startGame();
            game.phase = "dealOver";
            const oldDealer = game.dealer;
            const oldDeal = game.dealNumber;
            game.nextDeal();

            expect(game.dealer).to.equal(seatAfter(oldDealer));
            expect(game.dealNumber).to.equal(oldDeal + 1);
            expect(game.phase).to.equal("playing");
            expect(game.trick).to.have.lengthOf(0);
            expect(game.tricksWon).to.deep.equal({ NS: 0, EW: 0 });
            for (const seat of PLAY_ORDER) {
                expect(game.hands[seat]).to.have.lengthOf(13);
            }
        });

        it("should refuse to redeal when the deal is not over", () => {
            const game = new ClassicWhistGame(mulberry32(10));
            game.startGame();
            expect(() => game.nextDeal()).to.throw();
        });
    });
});