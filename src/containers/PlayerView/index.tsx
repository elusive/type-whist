import * as React from "react";
import * as styles from "./style.css";
import classNames from "classnames";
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

        // East and West sit at the sides of the table: avatar on top with the
        // hand as two horizontal rows beneath it, so the whole table stays
        // short enough to fit the viewport.
        const stacked = seat === Seat.West || seat === Seat.East;

        return (
            <div
                className={classNames(styles.player, {
                    [styles.playerStacked]: stacked,
                })}
                id={`seat-${seat}`}
                data-turn={isTurn ? "true" : "false"}
            >
                <div className={styles.seatHead}>
                    <PlayerAvatar name={name} variant={SEAT_VARIANTS[seat]} />
                    {isDealer &&
                        trumpCard !== undefined &&
                        trumpCard !== null && (
                            <span className={styles.trumpSlot}>
                                <Card card={trumpCard} isLarge={true} />
                                <span className={styles.trumpLabel}>
                                    Trump
                                </span>
                            </span>
                        )}
                </div>
                <div className={styles.seatBody}>
                    <div className={styles.seatInfo}>
                        {isDealer && <span className={styles.badge}>Dealer</span>}
                        {isTurn && (
                            <span className={styles.badge}>To play</span>
                        )}
                    </div>
                    <HandSpread
                        cards={cards}
                        faceDown={faceDown}
                        legal={legal}
                        onCardClick={onCardClick}
                        stacked={stacked}
                    />
                </div>
            </div>
        );
    }
}

export default PlayerView;