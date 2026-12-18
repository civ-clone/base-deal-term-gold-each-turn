import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/** An amount of gold, paid as each of the giver's turns starts while the agreement it leaves runs. */
export declare class GoldEachTurnTerm extends Term {
  private _amount;
  constructor(from: Player, to: Player, amount: number);
  amount(): number;
  runs(): boolean;
}
export default GoldEachTurnTerm;
