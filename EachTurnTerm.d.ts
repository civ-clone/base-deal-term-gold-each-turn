import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/**
 * A term that costs its giver an amount of gold as each of their turns starts, whatever becomes of it: what a player owes
 *  each turn is all of theirs together (`owedEachTurn`).
 */
export declare abstract class EachTurnTerm extends Term {
  private _amount;
  constructor(from: Player, to: Player, amount: number);
  amount(): number;
  runs(): boolean;
}
export default EachTurnTerm;
