import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** The gold `terms` cost whoever gives them each turn, whatever it pays for. */
export declare const eachTurn: (terms: Term[]) => number;
/** The gold `player` owes as each of their turns starts, on every agreement of theirs. */
export declare const owedEachTurn: (game: Game, player: Player) => number;
export default owedEachTurn;
