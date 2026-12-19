import EachTurnTerm from './EachTurnTerm';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import { agreements } from '@civ-clone/core-agreement/Agreement';

/** The gold `terms` cost whoever gives them each turn, whatever it pays for. */
export const eachTurn = (terms: Term[]): number =>
  terms
    .filter((term): term is EachTurnTerm => term instanceof EachTurnTerm)
    .reduce((total, term) => total + term.amount(), 0);

/** The gold `player` owes as each of their turns starts, on every agreement of theirs. */
export const owedEachTurn = (game: Game, player: Player): number =>
  eachTurn(
    game
      .extension(agreements)
      .getByPlayer(player)
      .flatMap((agreement) => agreement.running(player))
  );

export default owedEachTurn;
