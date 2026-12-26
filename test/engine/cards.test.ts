import { expect } from "chai";
import {
    buildDeck,
    shuffle,
    rankValue,
    beats,
    cardKey,
    SUITS,
    RANKS,
    Card,
} from "../../src/engine/cards";

describe("engine/cards", () => {
    describe("buildDeck", () => {
        it("should build 52 unique cards", () => {
            const deck = buildDeck();
            expect(deck).to.have.lengthOf(52);
            const keys = new Set(deck.map(cardKey));
            expect(keys.size).to.equal(52);
        });

        it("should contain 13 cards of each suit, ranks A through K", () => {
            const deck = buildDeck();
            for (const suit of SUITS) {
                const inSuit = deck.filter((c) => c.suit === suit);
                expect(inSuit).to.have.lengthOf(13);
                expect(inSuit.map((c) => c.rank).sort()).to.deep.equal(
                    [...RANKS].sort()
                );
            }
        });
    });

    describe("rankValue", () => {
        it("should rank ace high and deuce low", () => {
            expect(rankValue("A")).to.equal(14);
            expect(rankValue("K")).to.equal(13);
            expect(rankValue("10")).to.equal(10);
            expect(rankValue("2")).to.equal(2);
        });
    });

    describe("shuffle", () => {
        it("should preserve the multiset of cards", () => {
            const deck = buildDeck();
            const shuffled = shuffle(deck, () => 0.5);
            expect(shuffled).to.have.lengthOf(52);
            expect(shuffled.map(cardKey).sort()).to.deep.equal(
                deck.map(cardKey).sort()
            );
        });

        it("should be deterministic for a given rng", () => {
            const rng = () => 0.42;
            expect(shuffle(buildDeck(), rng)).to.deep.equal(
                shuffle(buildDeck(), rng)
            );
        });
    });

    describe("beats", () => {
        const heart = (rank: Card["rank"]): Card => ({ suit: "Hearts", rank });
        const spade = (rank: Card["rank"]): Card => ({ suit: "Spades", rank });
        const club = (rank: Card["rank"]): Card => ({ suit: "Clubs", rank });

        it("should let a trump beat a non-trump", () => {
            expect(beats(spade("2"), heart("A"), "Hearts", "Spades")).to.be
                .true;
            expect(beats(heart("A"), spade("2"), "Hearts", "Spades")).to.be
                .false;
        });

        it("should compare same-suit cards by rank", () => {
            expect(beats(heart("A"), heart("K"), "Hearts", "Spades")).to.be
                .true;
            expect(beats(heart("K"), heart("A"), "Hearts", "Spades")).to.be
                .false;
        });

        it("should let two trumps compare by rank", () => {
            expect(beats(spade("A"), spade("K"), "Hearts", "Spades")).to.be
                .true;
        });

        it("should not let an off-suit non-trump beat the led suit", () => {
            expect(beats(club("A"), heart("2"), "Hearts", "Spades")).to.be
                .false;
        });
    });
});