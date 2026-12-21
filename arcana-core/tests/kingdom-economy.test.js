import test from 'node:test';
import assert from 'node:assert/strict';
import { KingdomEconomy } from '../../src/arcana/KingdomEconomy.js';

test('only the first council commission is available at the start', () => {
  const economy = new KingdomEconomy({ persist: false });
  const quests = economy.getQuests();
  assert.equal(quests[0].status, 'available');
  assert.equal(quests[1].status, 'locked');
});

test('a council decision changes the realm and unlocks the next commission', () => {
  const economy = new KingdomEconomy({ persist: false });
  const before = economy.state.treasury;
  const result = economy.resolveQuest('winter-granary', 'sell-reserve');
  assert.equal(result.ok, true);
  assert.equal(economy.state.treasury, before + 250);
  assert.equal(economy.getQuests()[0].status, 'completed');
  assert.equal(economy.getQuests()[1].status, 'available');
});

test('a locked quest cannot be resolved early', () => {
  const economy = new KingdomEconomy({ persist: false });
  const result = economy.resolveQuest('royal-bridge', 'issue-bonds');
  assert.equal(result.ok, false);
  assert.equal(economy.state.debt, 0);
});

test('season advancement accounts for trade, upkeep, debt and market events', () => {
  const economy = new KingdomEconomy({ persist: false });
  const beforeSeason = economy.state.season;
  const result = economy.advanceSeason();
  assert.equal(economy.state.season, beforeSeason + 1);
  assert.equal(typeof result.net, 'number');
  assert.equal(typeof result.event, 'string');
});

test('royal bonds and guild partnership leave different financing structures', () => {
  const debtFunded = new KingdomEconomy({ persist: false });
  debtFunded.resolveQuest('winter-granary', 'staged-payments');
  debtFunded.resolveQuest('royal-bridge', 'issue-bonds');

  const partnered = new KingdomEconomy({ persist: false });
  partnered.resolveQuest('winter-granary', 'staged-payments');
  partnered.resolveQuest('royal-bridge', 'merchant-partnership');

  assert.ok(debtFunded.state.debt > partnered.state.debt);
  assert.ok(partnered.state.partnerShare > 0);
});
