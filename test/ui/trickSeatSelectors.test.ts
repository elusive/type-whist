import { expect } from "chai";
import * as fs from "fs";
import * as path from "path";
import { Seat } from "../../src/engine/game";

describe("trick diamond seat selectors", () => {
    it("GameView style.css selects on every Seat value", () => {
        const css = fs.readFileSync(
            path.join(
                __dirname,
                "..",
                "..",
                "src",
                "containers",
                "GameView",
                "style.css"
            ),
            "utf8"
        );
        for (const key in Seat) {
            const value = Seat[key as keyof typeof Seat];
            expect(css, `style.css is missing [data-seat="${value}"]`).to.contain(
                `[data-seat="${value}"]`
            );
        }
    });
});