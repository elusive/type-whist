# Type Whist

A single-player whist card game: one human player, a computer partner, and two computer opponents.

## Language

**Whist**:
Classic whist per `docs/rules/classic-whist.md` — no bidding, but a trump suit is set each deal by the dealer's turned last card. 13 tricks per deal; players must follow suit; the highest trump (or highest of the led suit if no trump was played) wins each trick.
_Avoid_: Bid Whist, auction variants, no-trump whist

**Deal**:
One full distribution of the 52-card deck: 13 cards to each player, played out as 13 tricks. A hand consists of one or more deals; the deal passes to the left after each deal.

**Trick**:
One round of plays: the leader plays a card, then each other player in turn order plays one. The highest card of the led suit wins; the trick winner leads the next trick.

**Team**:
A partnership of two players at opposite seats. North–South play against East–West; each team's score is the number of tricks it wins.

**Human**:
The single person at the table, seated South. The other three seats (North partner, East and West) are Computer players.

**Dealer**:
The player dealt the final card of the deal, which is turned face up to set the trump suit. The player to the dealer's left leads the first trick; thereafter each trick's winner leads the next.

**Score**:
Points earned by the majority-trick side of a deal: one point per trick won above six (a 7–6 deal scores 1, a 9–4 deal scores 3). The first team to reach 7 points wins the game.