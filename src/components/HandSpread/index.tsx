import * as React from "react";
import * as styles from "./style.css";
import classNames from "classnames";
import { Card as EngineCard, Suit, rankValue } from "../../engine/cards";
import { cardKey } from "../../engine/cards";
import { Card } from "../Card";

export interface HandSpreadProps {
    cards: EngineCard[];
    faceDown?: boolean;
    // When provided, only these cards are playable; the rest are dimmed.
    legal?: EngineCard[];
    onCardClick?: (card: EngineCard) => void;
    // Side seats (East/West): lay the hand out as two horizontal rows under
    // the avatar instead of a wrapped column beside it.
    stacked?: boolean;
}

const SUIT_ORDER: Record<Suit, number> = {
    Clubs: 0,
    Diamonds: 1,
    Hearts: 2,
    Spades: 3,
};

// Display order: by suit, then highest rank first. Pure presentation concern,
// so sorting happens here rather than in the engine.
export function sortForDisplay(cards: EngineCard[]): EngineCard[] {
    return cards.slice().sort((a, b) => {
        if (a.suit !== b.suit) {
            return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
        }
        return rankValue(b.rank) - rankValue(a.rank);
    });
}

export class HandSpread extends React.Component<HandSpreadProps, {}> {
    public render() {
        const { cards, faceDown, legal, onCardClick, stacked } = this.props;
        const legalKeys =
            legal !== undefined
                ? new Set(legal.map((c) => cardKey(c)))
                : null;

        return (
            <div
                className={classNames(styles.spread, {
                    [styles.spreadStacked]: stacked,
                })}
            >
                {sortForDisplay(cards).map((card) => {
                    const playable =
                        legalKeys === null || legalKeys.has(cardKey(card));
                    return (
                        <Card
                            key={cardKey(card)}
                            card={card}
                            faceDown={faceDown}
                            dimmed={!playable && !faceDown}
                            onClick={
                                playable && onCardClick !== undefined
                                    ? () => onCardClick(card)
                                    : undefined
                            }
                        />
                    );
                })}
            </div>
        );
    }
}

export default HandSpread;