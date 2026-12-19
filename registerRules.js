"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Gold_1 = require("@civ-clone/base-city-yield-gold/Gold");
const TermRuns_1 = require("@civ-clone/core-agreement/Rules/TermRuns");
const TermChoices_1 = require("@civ-clone/core-deal/Rules/TermChoices");
const DealValid_1 = require("@civ-clone/core-deal/Rules/DealValid");
const GoldTerm_1 = require("@civ-clone/base-deal-term-gold/GoldTerm");
const owed_1 = require("./owed");
const TermValid_1 = require("@civ-clone/core-deal/Rules/TermValid");
const criteria_1 = require("@civ-clone/core-deal/criteria");
const GoldEachTurnTerm_1 = require("./GoldEachTurnTerm");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/**
 * Gold each turn as a term in `game`. No more may be put down than would leave its giver enough, as the deal is made, for
 *  the next payment on everything they owe.
 */
const register = (game) => {
    game.classes.register(GoldEachTurnTerm_1.default);
    // None, for a player who keeps no gold (`getByPlayerAndType` throws).
    const treasuryOf = (player) => game.playerTreasuries
        .getByPlayer(player)
        .find((treasury) => treasury.yield() === Gold_1.default);
    game.rules.register(new TermChoices_1.default('base-deal-term-gold-each-turn:choices', (0, criteria_1.choosing)(GoldEachTurnTerm_1.default), new Effect_1.default((from, to) => {
        var _a, _b;
        // What is left once everything owed has been paid.
        const all = Math.floor(((_b = (_a = treasuryOf(from)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0) - (0, owed_1.default)(game, from));
        return all > 0 && treasuryOf(to) !== undefined
            ? [new GoldEachTurnTerm_1.default(from, to, all)]
            : [];
    })), new TermValid_1.default('base-deal-term-gold-each-turn:valid', (0, criteria_1.termIs)(GoldEachTurnTerm_1.default), new Effect_1.default((term) => {
        var _a, _b;
        const amount = term.amount();
        return (Number.isInteger(amount) &&
            amount > 0 &&
            amount <= ((_b = (_a = treasuryOf(term.from())) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0) &&
            treasuryOf(term.to()) !== undefined);
    })), new DealValid_1.default('base-deal-term-gold-each-turn:deal/valid/next-payment', new Effect_1.default((deal) => deal.players().every((player) => {
        var _a, _b;
        const terms = deal.terms(player), promised = (0, owed_1.eachTurn)(terms);
        // A player who owes more than they have may still make any other deal.
        return (promised === 0 ||
            terms
                .filter((term) => term instanceof GoldTerm_1.default)
                .reduce((total, term) => total + term.amount(), 0) +
                promised +
                (0, owed_1.default)(game, player) <=
                ((_b = (_a = treasuryOf(player)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0));
    }))), new TermRuns_1.default('base-deal-term-gold-each-turn:runs', (0, criteria_1.termIs)(GoldEachTurnTerm_1.default), new Effect_1.default((term, agreement) => {
        const amount = term.amount(), from = treasuryOf(term.from()), to = treasuryOf(term.to());
        if (from === undefined ||
            to === undefined ||
            from.value() < (0, owed_1.neededFor)(term, agreement)) {
            return false;
        }
        from.subtract(amount);
        to.add(amount);
        return true;
    })));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map