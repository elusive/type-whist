# Classic Whist

## Basics
- **Players:** Four, in two partnerships. Partners sit opposite each other.
- **Deck:** Standard 52 cards, no jokers.
- **Rank:** A (high), K, Q, J, 10, 9, 8, 7, 6, 5, 4, 3, 2 (low).
- **Goal:** Win more tricks than the other side.

## Setup
1. Choose partners and the first dealer, often by cutting the deck.
2. The dealer shuffles, and the player to the dealer's right cuts.
3. Deal one card at a time, clockwise, until each player has 13.
4. The last card, which belongs to the dealer, is turned face up. **Its suit is trump** for that hand.
5. The dealer picks that card up when playing to the first trick.

## Play
1. The player to the dealer's left leads any card.
2. Play continues clockwise, one card each.
3. You **must follow suit** if you can.
4. If you can't, you may play any card, including a trump.
5. The highest trump wins the trick. If no trump was played, the highest card of the suit led wins.
6. The winner of the trick leads the next one.

A hand has 13 tricks. There is no bidding, and partners may not discuss or signal what they hold outside of legitimate card play.

## Scoring
The side that wins the majority scores **1 point for each trick over six**. For example, winning 9 tricks scores 3 points.

A game is usually played to **5, 7 or 10 points**, so agree on the target before starting. The deal passes to the left after each hand.

## Optional: Honours

> **Not implemented** in this app (see `docs/stories/classic-whist/PLAN.md`,
> decision 2): scoring is trick points only. The section is kept for reference.

In traditional British play, the **honours** are the A, K, Q and J of trumps.

| Honours held by a partnership | Points |
|---|---|
| All four | 4 |
| Any three | 2 |
| Two each side | 0 |

- **Long whist** is played to 10 points, and a side already at 9 can't score honours.
- **Short whist** is played to 5 points, and a side already at 4 can't score honours.
- Trick points are counted before honours, which matters when both sides are close to winning.

## Revoking

> **Not implemented** in this app (see `docs/stories/classic-whist/PLAN.md`,
> decision 3): illegal plays are prevented at the engine/UI level, so a revoke
> cannot occur. The section is kept for reference.

A **revoke** is failing to follow suit when you could have. It can be corrected before the trick is turned over and before you or your partner plays to the next one. After that, it stands and is penalised, traditionally by **3 tricks or 3 points**. House rules vary, and many groups use 2.