"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.owedEachTurn = exports.eachTurn = void 0;
const EachTurnTerm_1 = require("./EachTurnTerm");
const Agreement_1 = require("@civ-clone/core-agreement/Agreement");
/** The gold `terms` cost whoever gives them each turn, whatever it pays for. */
const eachTurn = (terms) => terms
    .filter((term) => term instanceof EachTurnTerm_1.default)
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