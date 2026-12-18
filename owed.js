"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.owedEachTurn = exports.eachTurn = void 0;
const GoldEachTurnTerm_1 = require("./GoldEachTurnTerm");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
/** The gold `terms` come to each turn. */
const eachTurn = (terms) => terms
    .filter((term) => term instanceof GoldEachTurnTerm_1.default)
    .reduce((total, term) => total + term.amount(), 0);
exports.eachTurn = eachTurn;
/** The gold `player` owes as each of their turns starts, on every agreement of theirs. */
const owedEachTurn = (game, player) => (0, exports.eachTurn)(game
    .extension(Agreement_1.agreements)
    .getByPlayer(player)
    .flatMap((agreement) => agreement.running(player)));
exports.owedEachTurn = owedEachTurn;
exports.default = exports.owedEachTurn;
//# sourceMappingURL=owed.js.map