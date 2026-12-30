import * as React from "react";
import * as styles from "./style.css";
import { observer } from "mobx-react";
import classNames from "classnames";
import PlayerView from "../PlayerView";
import { AppContext } from "../../AppContext";
import { Seat } from "../../engine/game";
import { Card } from "../../components/Card";
import { cardKey } from "../../engine/cards";

const SEAT_NAMES: Record<Seat, string> = {
    North: "North",
    East: "East",
    South: "You",
    West: "West",
};

export const GameView = observer(() => {
    const { gameStore } = React.useContext(AppContext);

    // Kick off the first deal once, on mount (not during render).
    React.useEffect(() => {
        gameStore.startGame();
    }, [gameStore]);

    const {
        phase,
        hands,
        displayTrick,
        displayTrickWinner,
        scores,
        tricksWon,
        lastTrickWinner,
        dealNumber,
        trumpSuit,
        trumpCard,
        dealer,
        leader,
        turn,
        winner,
        humanLegalMoves,
    } = gameStore;

    const gameOver = phase === "gameOver";

    const renderSeat = (seat: Seat) => (
        <PlayerView
            seat={seat}
            name={SEAT_NAMES[seat]}
            cards={hands[seat]}
            isDealer={dealer === seat}
            isTurn={phase === "playing" && turn === seat}
            faceDown={seat !== Seat.South}
            legal={seat === Seat.South ? humanLegalMoves : undefined}
            trumpCard={dealer === seat ? trumpCard : null}
            onCardClick={
                seat === Seat.South
                    ? (card) => gameStore.playHuman(card)
                    : undefined
            }
        />
    );

    return (
        <div className={styles.gameView}>
            <header className={styles.header}>
                <div className={styles.scoreBlock}>
                    <span className={styles.score}>
                        North–South {scores.NS} — {scores.EW} East–West
                    </span>
                    <span className={styles.trickInfo}>
                        Tricks this deal: North–South {tricksWon.NS} —{" "}
                        {tricksWon.EW} East–West
                        {lastTrickWinner !== null
                            ? ` · Last trick: ${SEAT_NAMES[lastTrickWinner]}`
                            : ""}
                    </span>
                </div>
                <span className={styles.dealInfo}>
                    Deal {dealNumber} · Trump:{" "}
                    {trumpSuit !== null ? trumpSuit : "—"} · Leader:{" "}
                    {SEAT_NAMES[leader]}
                </span>
            </header>

            <div className={styles.table}>
                <div className={styles.north}>{renderSeat(Seat.North)}</div>
                <div className={styles.west}>{renderSeat(Seat.West)}</div>
                <div className={styles.center}>
                    <div className={styles.trickArea}>
                        {displayTrick.length === 0 && (
                            <span className={styles.trickEmpty}>
                                Play the first card to start the trick
                            </span>
                        )}
                        {displayTrick.map((play) => (
                            <div
                                key={cardKey(play.card)}
                                data-seat={play.seat}
                                className={classNames(styles.trickPlay, {
                                    [styles.trickCardWinner]:
                                        displayTrickWinner !== null &&
                                        displayTrickWinner.seat === play.seat,
                                })}
                            >
                                <Card card={play.card} />
                            </div>
                        ))}
                    </div>
                </div>
                <div className={styles.east}>{renderSeat(Seat.East)}</div>
                <div className={styles.south}>{renderSeat(Seat.South)}</div>
            </div>

            {gameOver && (
                <div className={styles.overlay}>
                    <div className={styles.overlayBox}>
                        <h2>
                            {winner === "NS"
                                ? "North–South wins!"
                                : "East–West wins!"}
                        </h2>
                        <p>
                            Final score: North–South {scores.NS} — {scores.EW}{" "}
                            East–West
                        </p>
                        <button
                            type="button"
                            className={styles.playAgainButton}
                            onClick={() => gameStore.playAgain()}
                        >
                            Play Again
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
});

export default GameView;