# base-deal-term-gold-each-turn

`GoldEachTurnTerm`: an amount of gold, paid as each of its giver's turns starts for as long as the agreement it leaves
runs ([core-agreement](https://github.com/civ-clone/core-agreement)). It must be a whole amount, at least 1, and no more
than the giver has as the deal is made. A deal has one from each player at most. As a choice, it is all the gold its giver
has. Less may be put down, or picked to fill in an open term.

The first payment is at the start of the giver's next turn. One they haven't the gold for isn't paid in part: the
agreement ends, broken by them.

Whether a game has it is the rule set's (`TermInRules`).
