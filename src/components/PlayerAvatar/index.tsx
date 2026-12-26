import * as React from "react";
import * as styles from "./style.css";
import face1 from "../../assets/images/male-face-1.png";
import face2 from "../../assets/images/male-face-2.png";
import face3 from "../../assets/images/male-face-3.png";
import face4 from "../../assets/images/male-face-4.png";

export interface PlayerAvatarProps {
    name: string;
    // Optional stable index into the face set, so each seat can get a
    // distinct face (hashing the name collided for some seat names).
    variant?: number;
}

const FACES: string[] = [face1, face2, face3, face4];

// Pick a face deterministically from the name so a player keeps the same
// avatar across renders and deals. (The old code built a runtime relative
// URL that webpack never bundled, and re-randomized on every render.)
function faceFor(name: string, variant?: number): string {
    if (variant !== undefined) {
        return FACES[((variant % FACES.length) + FACES.length) % FACES.length];
    }
    let hash = 0;
    for (let i = 0; i < name.length; i += 1) {
        hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    return FACES[hash % FACES.length];
}

export const PlayerAvatar = (props: PlayerAvatarProps) => {
    return (
        <div className={styles.avatar}>
            <figure>
                <img src={faceFor(props.name, props.variant)} alt={props.name} />
                <figcaption>{props.name}</figcaption>
            </figure>
        </div>
    );
};