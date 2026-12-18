"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoldEachTurnTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/** An amount of gold, paid as each of the giver's turns starts while the agreement it leaves runs. */
class GoldEachTurnTerm extends Term_1.default {
    constructor(from, to, amount) {
        super(from, to);
        this._amount = amount;
        this.addKey('amount');
    }
    amount() {
        return this._amount;
    }
    runs() {
        return true;
    }
}
exports.GoldEachTurnTerm = GoldEachTurnTerm;
exports.default = GoldEachTurnTerm;
//# sourceMappingURL=GoldEachTurnTerm.js.map