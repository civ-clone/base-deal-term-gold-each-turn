import EachTurnTerm from './EachTurnTerm';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import Agreement, { agreements } from '@civ-clone/core-agreement/Agreement';

/** The gold `terms` cost whoever gives them each turn, whatever it pays for. */
export const eachTurn = (terms: Term[]): number =>
  terms
    .filter((term): term is EachTurnTerm => term instanceof EachTurnTerm)
    .reduce((total, term) => total + term.amount(), 0);

/**
 * The gold a turn's payment of `term` has to find there before any of it is taken: for the first its giver gives each turn
 *  on `agreement`, all they do, so that who can't pay for everything on it pays for none of it.
 */
export const neededFor = (term: EachTurnTerm, agreement: Agreement): number => {
  const terms = agreement
    .running(term.from())
    .filter((one): one is EachTurnTerm => one instanceof EachTurnTerm);

  return terms[0] === term ? eachTurn(terms) : term.amount();
};

/** The gold `player` owes as each of their turns starts, on every agreement of theirs. */
export const owedEachTurn = (game: Game, player: Player): number =>
  eachTurn(
    game
      .extension(agreements)
      .getByPlayer(player)
      .flatMap((agreement) => agreement.running(player))
  );

export default owedEachTurn;
