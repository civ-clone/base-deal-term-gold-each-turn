import Civilization from '@civ-clone/core-civilization/Civilization';
import Deal from '@civ-clone/core-deal/Deal';
import EachTurnTerm from '../EachTurnTerm';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import GoldEachTurnTerm from '../GoldEachTurnTerm';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { agreements } from '@civ-clone/core-agreement/Agreement';
import { brokenAgreements } from '@civ-clone/core-agreement/BrokenAgreement';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { checkDeal } from '@civ-clone/core-deal/settle';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { SaveGame } from '@civ-clone/core-save-game/SaveGame';
import { expect } from 'chai';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import GoldTerm from '@civ-clone/base-deal-term-gold/GoldTerm';
import TermCarriedOut from '@civ-clone/core-deal/Rules/TermCarriedOut';
import { owedEachTurn } from '../owed';
import { termIs } from '@civ-clone/core-deal/criteria';
import register from '../registerRules';
import { register as registerAgreements } from '@civ-clone/core-agreement/registerRules';

class Greek extends Civilization {}
class English extends Civilization {}

const setUp = (...amounts: number[]) => {
  const game = new Game(),
    [a, b] = amounts.map((amount) => {
      const player = new Player(game.rules),
        treasury = new PlayerTreasury(
          player,
          Gold,
          game.cityBuilds,
          game.rules
        );

      treasury.set(amount);
      game.playerTreasuries.register(treasury);

      return player;
    });

  registerAgreements(game);
  register(game);
  game.rules.register(new TermInRules(new Effect((): boolean => true)));

  return {
    a,
    b,
    game,
    gold: () =>
      [a, b].map((player) =>
        game.playerTreasuries.getByPlayerAndType(player, Gold).value()
      ),
    valid: (amount: number): boolean =>
      checkDeal(
        new Deal(a, b, new GoldEachTurnTerm(a, b, amount)),
        game.rules
      ) === null,
  };
};

describe('GoldEachTurnTerm', (): void => {
  it('pays nothing as the deal is made, then the amount at the start of each of its giver’s turns', async (): Promise<void> => {
    const { a, b, game, gold } = setUp(100, 20);

    await carryOut(new Deal(b, a, new GoldEachTurnTerm(a, b, 30)), game.rules);
    expect(gold()).eql([100, 20]);

    game.rules.process(TurnStart, b);
    expect(gold()).eql([100, 20]);

    game.rules.process(TurnStart, a);
    game.rules.process(TurnStart, a);
    expect(gold()).eql([40, 80]);
  });

  it('breaks the agreement when the gold isn’t there, and pays no part of it', async (): Promise<void> => {
    const { a, b, game, gold } = setUp(50, 0);

    await carryOut(new Deal(a, b, new GoldEachTurnTerm(a, b, 30)), game.rules);
    game.rules.process(TurnStart, a);
    game.rules.process(TurnStart, a);

    expect(gold()).eql([20, 30]);
    expect(game.extension(agreements).entries()).eql([]);
    expect(game.extension(brokenAgreements).brokenBy(a, b).length).equal(1);
  });

  it('pays for none of an agreement that its giver can’t pay for all of', async (): Promise<void> => {
    const { a, b, game, gold } = setUp(50, 0);

    await carryOut(
      new Deal(
        a,
        b,
        new GoldEachTurnTerm(a, b, 20),
        new GoldEachTurnTerm(a, b, 10)
      ),
      game.rules
    );
    game.rules.process(TurnStart, a);
    expect(gold()).eql([20, 30]);

    // Enough for the first and not for both.
    game.playerTreasuries.getByPlayerAndType(a, Gold).set(25);
    game.rules.process(TurnStart, a);
    expect(gold()).eql([25, 30]);
    expect(game.extension(agreements).entries()).eql([]);
  });

  it('is a whole amount, of at least 1, and no more than its giver has', (): void => {
    const { valid } = setUp(100, 0);

    [0, -5, 1.5, NaN, Infinity, 101].forEach(
      (amount) => expect(valid(amount)).false
    );
    expect([valid(1), valid(100)]).eql([true, true]);
  });

  it('is offered as all its giver has and doesn’t owe, or not at all with none', (): void => {
    const { a, b, game } = setUp(100, 0);

    expect(
      choicesOf(a, b, GoldEachTurnTerm, game.rules).map((term) =>
        (term as GoldEachTurnTerm).amount()
      )
    ).eql([100]);
    expect(choicesOf(b, a, GoldEachTurnTerm, game.rules)).eql([]);
  });

  it('leaves enough for the next payment on everything its giver owes', async (): Promise<void> => {
    const { a, b, game } = setUp(100, 1000),
      made = (now: number, each: number) =>
        checkDeal(
          new Deal(
            a,
            b,
            new GoldTerm(a, b, now),
            new GoldEachTurnTerm(a, b, each)
          ),
          game.rules
        )?.reason ?? null;

    game.rules.register(
      new TermCarriedOut(termIs(GoldTerm), new Effect((): void => {}))
    );
    expect([made(60, 40), made(60, 41)]).eql([null, 'together']);

    await carryOut(new Deal(a, b, new GoldEachTurnTerm(a, b, 30)), game.rules);
    expect([made(30, 40), made(30, 41)]).eql([null, 'together']);
    // What is offered is what could be put down: all that isn't owed.
    expect(
      (choicesOf(a, b, GoldEachTurnTerm, game.rules)[0] as any).amount()
    ).equal(70);
    // Someone who owes more than they have can still make a deal of something else.
    game.playerTreasuries.getByPlayerAndType(a, Gold).set(10);
    expect(checkDeal(new Deal(a, b, new GoldTerm(a, b, 10)), game.rules)).equal(
      null
    );
    expect(choicesOf(a, b, GoldEachTurnTerm, game.rules)).eql([]);
    // What the other player owes is theirs.
    expect(owedEachTurn(game, a)).equal(30);
    expect(owedEachTurn(game, b)).equal(0);
  });

  it('counts any other kind that costs its giver gold each turn in what they owe', async (): Promise<void> => {
    class Fund extends EachTurnTerm {}

    const { a, b, game, gold, valid } = setUp(100, 0);

    await carryOut(new Deal(a, b, new Fund(a, b, 60)), game.rules);
    expect(owedEachTurn(game, a)).equal(60);
    expect([valid(40), valid(41)]).eql([true, false]);
    // What it does is for its own rules to say.
    game.rules.process(TurnStart, a);
    expect(gold()).eql([100, 0]);
  });

  it('goes on paying after a save', async (): Promise<void> => {
    const { a, b, game } = setUp(100, 0),
      ready = (one: Game): Game => {
        registerClasses(one);
        one.classes.register(Greek, English, Gold);
        one.engine.registerPlugins({ '@civ-clone/core-save-game': 'test' });

        return one;
      },
      loaded = ready(new Game());

    registerAgreements(loaded);
    register(loaded);
    ready(game);
    a.setCivilization(new Greek());
    b.setCivilization(new English());
    game.players.register(a, b);

    await carryOut(new Deal(a, b, new GoldEachTurnTerm(a, b, 30)), game.rules);
    game.rules.process(TurnStart, a);
    hydrate(JSON.parse(JSON.stringify(save(game))) as SaveGame, loaded);

    const [agreement] = loaded.extension(agreements).entries(),
      [from, to] = agreement.players();

    expect(agreement.left(from)).equal(29);
    expect(agreement.terms()[0]).instanceof(GoldEachTurnTerm);
    loaded.rules.process(TurnStart, from);
    expect(
      [from, to].map((player) =>
        loaded.playerTreasuries.getByPlayerAndType(player, Gold).value()
      )
    ).eql([40, 60]);
  });
});
