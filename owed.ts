import Game from '@civ-clone/core-game/Game';
import GoldEachTurnTerm from './GoldEachTurnTerm';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import { agreements } from '@civ-clone/core-agreement/Agreement';

/** The gold `terms` come to each turn. */
export const eachTurn = (terms: Term[]): number =>
  terms
    .filter(
      (term): term is GoldEachTurnTerm => term instanceof GoldEachTurnTerm
    )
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
