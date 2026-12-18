import Effect from '@civ-clone/core-rule/Effect';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Term from '@civ-clone/core-deal/Term';
import TermRuns from '@civ-clone/core-agreement/Rules/TermRuns';
import TermChoices from '@civ-clone/core-deal/Rules/TermChoices';
import TermValid from '@civ-clone/core-deal/Rules/TermValid';
import { choosing, termIs } from '@civ-clone/core-deal/criteria';
import Game from '@civ-clone/core-game/Game';
import GoldEachTurnTerm from './GoldEachTurnTerm';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/**
 * Gold each turn as a term in `game`. No more may be put down than its giver has now, so the first payment at least is
 *  there.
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
        const all = Math.floor(treasuryOf(from)?.value() ?? 0);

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
    new TermRuns(
      'base-deal-term-gold-each-turn:runs',
      termIs(GoldEachTurnTerm),
      new Effect((term: Term): boolean => {
        const amount = (term as GoldEachTurnTerm).amount(),
          from = treasuryOf(term.from()),
          to = treasuryOf(term.to());

        if (from === undefined || to === undefined || from.value() < amount) {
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
