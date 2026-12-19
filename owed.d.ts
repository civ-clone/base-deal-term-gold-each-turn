import EachTurnTerm from './EachTurnTerm';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import Agreement from '@civ-clone/core-agreement/Agreement';
/** The gold `terms` cost whoever gives them each turn, whatever it pays for. */
export declare const eachTurn: (terms: Term[]) => number;
/**
 * The gold a turn's payment of `term` has to find there before any of it is taken: for the first its giver gives each turn
 *  on `agreement`, all they do, so that who can't pay for everything on it pays for none of it.
 */
export declare const neededFor: (
  term: EachTurnTerm,
  agreement: Agreement
) => number;
/** The gold `player` owes as each of their turns starts, on every agreement of theirs. */
export declare const owedEachTurn: (game: Game, player: Player) => number;
export default owedEachTurn;
