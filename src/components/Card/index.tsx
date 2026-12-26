import * as React from "react";
import * as styles from "./style.css";
import classNames from "classnames";
import { Card as EngineCard, Suit } from "../../engine/cards";

export interface CardProps {
    card: EngineCard;
    isLarge?: boolean;
    faceDown?: boolean;
    dimmed?: boolean;
    onClick?: () => void;
}

const SUIT_CHARACTER: Record<Suit, string> = {
    Clubs: "♣",
    Diamonds: "♦",
    Hearts: "♥",
    Spades: "♠",
};

function suitStyleClass(suit: Suit): string {
    switch (suit) {
        case "Clubs":
            return styles.clubs;
        case "Diamonds":
            return styles.diamonds;
        case "Hearts":
            return styles.hearts;
        case "Spades":
            return styles.spades;
    }
}

export class Card extends React.Component<CardProps, {}> {
    public render() {
        const { card, isLarge, faceDown, dimmed, onClick } = this.props;

        if (faceDown) {
            return (
                <div
                    className={classNames(styles.cardBack, {
                        [styles.large]: isLarge,
                    })}
                />
            );
        }

        return (
            <div
                className={classNames(
                    isLarge ? styles.card : styles.card2,
                    { [styles.dimmed]: dimmed },
                    { [styles.clickable]: onClick !== undefined }
                )}
                onClick={onClick}
            >
                <div
                    className={classNames(styles.top, suitStyleClass(card.suit))}
                >
                    <span className={styles.valueTop}>{card.rank}</span>
                    <br />
                    <span className={styles.suitTop}>
                        {SUIT_CHARACTER[card.suit]}
                    </span>
                </div>
                <div
                    className={classNames(styles.suit, suitStyleClass(card.suit))}
                ></div>
                <div
                    className={classNames(
                        styles.bottom,
                        suitStyleClass(card.suit)
                    )}
                >
                    <span
                        className={classNames(styles.upsideDown, styles.suitBottom)}
                    >
                        {SUIT_CHARACTER[card.suit]}
                    </span>
                    <br />
                    <span
                        className={classNames(
                            styles.upsideDown,
                            styles.valueBottom
                        )}
                    >
                        {card.rank}
                    </span>
                </div>
            </div>
        );
    }
}

export default Card;