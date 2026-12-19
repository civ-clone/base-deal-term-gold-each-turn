# base-deal-term-gold-each-turn

`GoldEachTurnTerm`: an amount of gold, paid as each of its giver's turns starts for as long as the agreement it leaves
runs ([core-agreement](https://github.com/civ-clone/core-agreement)). It must be a whole amount, at least 1, and no more
than the giver has as the deal is made. A deal has one from each player at most. As a choice, it is all the gold its giver
has. Less may be put down, or picked to fill in an open term.

With the gold the giver hands over on the same deal, and what they already owe each turn, it can't come to more than they
have (`DealValid`), so the next payment is there as the deal is made. `owedEachTurn(game, player)` is what they owe.

The first payment is at the start of the giver's next turn. One they haven't the gold for isn't paid in part: the
agreement ends, broken by them.

Another kind of term that costs its giver gold each turn extends `EachTurnTerm`, as this one does, and counts in all of
that: what they owe is one sum, whatever it pays for. Its own `TermRuns` rule has to ask `neededFor(term, agreement)` for
the gold that must be there, as this one's does, so that nothing is paid on an agreement that can't be paid in full.

Whether a game has it is the rule set's (`TermInRules`).
