import * as React from "react";
import * as styles from "./style.css";
import { PlayerAvatar } from "../../components/PlayerAvatar";
import { HandSpread } from "../../components/HandSpread";
import { Card } from "../../components/Card";
import { Seat } from "../../engine/game";
import { Card as EngineCard } from "../../engine/cards";

const SEAT_VARIANTS: Record<Seat, number> = {
    North: 0,
    West: 1,
    South: 2,
    East: 3,
};

export interface PlayerViewProps {
    seat: Seat;
    name: string;
    cards: EngineCard[];
    isDealer: boolean;
    isTurn: boolean;
    faceDown?: boolean;
    // Only the human's hand is interactive.
    legal?: EngineCard[];
    trumpCard?: EngineCard | null;
    onCardClick?: (card: EngineCard) => void;
}

export class PlayerView extends React.Component<PlayerViewProps, {}> {
    public render() {
        const {
            seat,
            name,
            cards,
            isDealer,
            isTurn,
            faceDown,
            legal,
            trumpCard,
            onCardClick,
        } = this.props;

        return (
            <div
                className={styles.player}
                id={`seat-${seat}`}
                data-turn={isTurn ? "true" : "false"}
            >
                <PlayerAvatar name={name} variant={SEAT_VARIANTS[seat]} />
                <div className={styles.seatBody}>
                    <div className={styles.seatInfo}>
                        {isDealer && <span className={styles.badge}>Dealer</span>}
                        {isTurn && (
                            <span className={styles.badge}>To play</span>
                        )}
                        {isDealer &&
                            trumpCard !== undefined &&
                            trumpCard !== null && (
                                <span className={styles.trumpSlot}>
                                    <Card card={trumpCard} isLarge={true} />
                                </span>
                            )}
                    </div>
                    <HandSpread
                        cards={cards}
                        faceDown={faceDown}
                        legal={legal}
                        onCardClick={onCardClick}
                    />
                </div>
            </div>
        );
    }
}

export default PlayerView;