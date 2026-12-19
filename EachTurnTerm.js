"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EachTurnTerm = void 0;
const Term_1 = require("@civ-clone/core-deal/Term");
/**
 * A term that costs its giver an amount of gold as each of their turns starts, whatever becomes of it: what a player owes
 *  each turn is all of theirs together (`owedEachTurn`).
 */
class EachTurnTerm extends Term_1.default {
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
exports.EachTurnTerm = EachTurnTerm;
exports.default = EachTurnTerm;
//# sourceMappingURL=EachTurnTerm.js.map