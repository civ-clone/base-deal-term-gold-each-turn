import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';

/** An amount of gold, paid as each of the giver's turns starts while the agreement it leaves runs. */
export class GoldEachTurnTerm extends Term {
  private _amount: number;

  constructor(from: Player, to: Player, amount: number) {
    super(from, to);

    this._amount = amount;

    this.addKey('amount');
  }

  amount(): number {
    return this._amount;
  }

  runs(): boolean {
    return true;
  }
}

export default GoldEachTurnTerm;
