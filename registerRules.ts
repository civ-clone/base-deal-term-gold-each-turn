import Effect from '@civ-clone/core-rule/Effect';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Term from '@civ-clone/core-deal/Term';
import TermRuns from '@civ-clone/core-agreement/Rules/TermRuns';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import DealValid from '@civ-clone/core-deal/Rules/DealValid';
import Deal from '@civ-clone/core-deal/Deal';
import GoldTerm from '@civ-clone/base-deal-term-gold/GoldTerm';
import owedEachTurn, { eachTurn, neededFor } from './owed';
import Agreement from '@civ-clone/core-agreement/Agreement';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import { choosing, termIs } from '@civ-clone/core-deal/criteria';
import Game from '@civ-clone/core-game/Game';
import GoldEachTurnTerm from './GoldEachTurnTerm';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/**
 * Gold each turn as a term in `game`. No more may be put down than would leave its giver enough, as the deal is made, for
 *  the next payment on everything they owe.
 */
export const register = (game: Game): void => {
  game.classes.register(GoldEachTurnTerm);

  // None, for a player who keeps no gold (`getByPlayerAndType` throws).
  const treasuryOf = (player: Player): PlayerTreasury | undefined =>
    game.playerTreasuries
      .getByPlayer(player)
      .find((treasury) => treasury.yield() === Gold);

  game.rules.register(
    new TermChoices(
      'base-deal-term-gold-each-turn:choices',
      choosing(GoldEachTurnTerm),
      new Effect((from: Player, to: Player): Term[] => {
        // What is left once everything owed has been paid.
        const all = Math.floor(
          (treasuryOf(from)?.value() ?? 0) - owedEachTurn(game, from)
        );

        return all > 0 && treasuryOf(to) !== undefined
          ? [new GoldEachTurnTerm(from, to, all)]
          : [];
      })
    ),
    new TermValid(
      'base-deal-term-gold-each-turn:valid',
      termIs(GoldEachTurnTerm),
      new Effect((term: Term): boolean => {
        const amount = (term as GoldEachTurnTerm).amount();

        return (
          Number.isInteger(amount) &&
          amount > 0 &&
          amount <= (treasuryOf(term.from())?.value() ?? 0) &&
          treasuryOf(term.to()) !== undefined
        );
      })
    ),
    new DealValid(
      'base-deal-term-gold-each-turn:deal/valid/next-payment',
      new Effect((deal: Deal): boolean =>
        deal.players().every((player) => {
          const terms = deal.terms(player),
            promised = eachTurn(terms);

          // A player who owes more than they have may still make any other deal.
          return (
            promised === 0 ||
            terms
              .filter((term): term is GoldTerm => term instanceof GoldTerm)
              .reduce((total, term) => total + term.amount(), 0) +
              promised +
              owedEachTurn(game, player) <=
              (treasuryOf(player)?.value() ?? 0)
          );
        })
      )
    ),
    new TermRuns(
      'base-deal-term-gold-each-turn:runs',
      termIs(GoldEachTurnTerm),
      new Effect((term: Term, agreement: Agreement): boolean => {
        const amount = (term as GoldEachTurnTerm).amount(),
          from = treasuryOf(term.from()),
          to = treasuryOf(term.to());

        if (
          from === undefined ||
          to === undefined ||
          from.value() < neededFor(term as GoldEachTurnTerm, agreement)
        ) {
          return false;
        }

        from.subtract(amount);
        to.add(amount);

        return true;
      })
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
