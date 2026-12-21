const SAVE_KEY = 'arcana.kingdom-economy.v1';

export const FINANCE_QUESTS = [
  {
    id: 'winter-granary',
    title: 'The Winter Granary',
    chapter: '01 · Liquidity',
    concept: 'Cash flow and working capital',
    requires: [],
    brief: 'The granaries are full, but the Crown must pay millers and caravaners today. The spring market will pay for its grain later. The realm looks healthy on paper; the purse is nearly empty.',
    prompt: 'How should the Crown bridge the gap without starving the winter stores?',
    lesson: 'A profitable realm can still run out of spendable cash. Money tied up in stock or unpaid sales cannot pay a supplier today.',
    choices: [
      {
        id: 'sell-reserve',
        title: 'Release surplus grain',
        detail: 'Sell part of the reserve now. The treasury gets breathing room, but the winter buffer becomes thinner.',
        outcome: 'The market buys the surplus immediately. The Crown has spendable silver, but the storehouse is less prepared for a harsh winter.',
        changes: { treasury: 250, grain: -24, prosperity: -2, trade: 2 }
      },
      {
        id: 'merchant-loan',
        title: 'Borrow from the Merchant Bank',
        detail: 'Secure a fast loan. Suppliers are paid today, but the bank expects interest every season.',
        outcome: 'The lenders release the funds and the mills keep running. The decision protects operations now, while creating a fixed claim on future treasury income.',
        changes: { treasury: 400, debt: 440, prosperity: 3, trust: 1 }
      },
      {
        id: 'staged-payments',
        title: 'Negotiate staged supplier payments',
        detail: 'Ask suppliers to accept smaller payments over the season. It protects the reserve but requires trust.',
        outcome: 'The guild accepts a staged schedule. The Crown avoids a large new loan and keeps its stores intact, but must honour the agreement.',
        changes: { treasury: 75, supplierTrust: 8, prosperity: 3, trade: 1 }
      }
    ]
  },
  {
    id: 'royal-bridge',
    title: 'The Royal Bridge',
    chapter: '02 · Financing',
    concept: 'Debt, ownership and leverage',
    requires: ['winter-granary'],
    brief: 'A bridge would connect three merchant towns and open a faster route to the coast. The work is expensive. The treasury cannot comfortably pay for the entire project upfront.',
    prompt: 'Who should provide the capital for the bridge?',
    lesson: 'Borrowing lets the Crown keep future toll income, but repayments are due even in a poor season. A partner brings capital without scheduled debt payments, in exchange for a share of the upside.',
    choices: [
      {
        id: 'issue-bonds',
        title: 'Issue Royal Bonds',
        detail: 'Borrow from lenders and keep the bridge and its future toll income under Crown control.',
        outcome: 'The bridge opens under the Crown banner. Trade improves, but interest now competes with every other public expense.',
        changes: { treasury: -360, debt: 520, bridgeBuilt: true, trade: 19, prosperity: 10 }
      },
      {
        id: 'merchant-partnership',
        title: 'Invite the Merchant Guild',
        detail: 'The Guild contributes to construction and receives a negotiated share of future toll income.',
        outcome: 'The Guild helps fund the bridge. The Crown avoids a large new loan, but some future toll income now belongs to its partners.',
        changes: { treasury: -210, partnerShare: 18, bridgeBuilt: true, trade: 16, prosperity: 9, trust: 3 }
      },
      {
        id: 'delay-works',
        title: 'Postpone construction',
        detail: 'Keep the treasury intact and wait for a stronger season, accepting slower trade for now.',
        outcome: 'The treasury is protected in the short term, but merchants continue taking the long road and the towns lose momentum.',
        changes: { trade: -8, prosperity: -4, trust: -3 }
      }
    ]
  },
  {
    id: 'glassworks',
    title: 'The Glassworks',
    chapter: '03 · Pricing',
    concept: 'Demand, margins and pricing',
    requires: ['royal-bridge'],
    brief: 'The royal glassworks has a new crystal lantern. Merchants want it, but the workshop can only produce so many. The price will determine how quickly the stock sells and how much each sale contributes to the treasury.',
    prompt: 'What price should the workshop charge?',
    lesson: 'A lower price can attract more buyers while leaving less on each sale. A premium price earns more per item, but some customers will walk away. The best price depends on demand and capacity.',
    choices: [
      {
        id: 'popular-price',
        title: 'Price for the whole market',
        detail: 'Set an accessible price. More households can buy, but each lantern brings in less.',
        outcome: 'The lantern becomes common across the towns. Sales volume rises and reputation improves, although the workshop earns less from each piece.',
        changes: { treasury: 160, trade: 14, prosperity: 4, trust: 2 }
      },
      {
        id: 'balanced-price',
        title: 'Choose a balanced price',
        detail: 'Keep the lantern within reach of merchants while protecting a healthy return on each sale.',
        outcome: 'Demand remains steady and the workshop earns a reliable return. Neither volume nor margin is pushed to an extreme.',
        changes: { treasury: 230, trade: 7, prosperity: 5, trust: 3 }
      },
      {
        id: 'premium-price',
        title: 'Make it a luxury good',
        detail: 'Charge more for each lantern. Fewer customers will buy, but each completed sale is worth more.',
        outcome: 'The lantern becomes a status symbol. The workshop collects more from each buyer, but many ordinary households are priced out.',
        changes: { treasury: 275, trade: -5, prosperity: 1, trust: -2 }
      }
    ]
  },
  {
    id: 'royal-ledger',
    title: 'The Royal Ledger',
    chapter: '04 · Profit vs cash',
    concept: 'Receivables and cash conversion',
    requires: ['glassworks'],
    brief: 'The Crown has completed a large order for the coastal fleet. The sale has been recorded, but the fleet will pay after its next voyage. Meanwhile, the royal workshops need silver for wages and materials.',
    prompt: 'How should the treasury handle money it has earned but not yet received?',
    lesson: 'A sale can be real and still not be cash in the treasury. Waiting preserves the full amount; an early-payment discount gives up some value to receive usable cash sooner.',
    choices: [
      {
        id: 'wait-invoice',
        title: 'Wait for the full payment',
        detail: 'Keep the full value of the order and manage the short-term cash gap another way.',
        outcome: 'The Crown keeps the full claim against the fleet. The ledger looks strong, but the workshop must manage its cash carefully until payment arrives.',
        changes: { receivables: 180, trade: 2, trust: 3 }
      },
      {
        id: 'early-settlement',
        title: 'Offer an early-payment discount',
        detail: 'Give the fleet a modest discount in exchange for silver now.',
        outcome: 'The fleet pays early. The Crown receives slightly less than the invoice value, but the workshops can pay workers and suppliers on time.',
        changes: { treasury: 175, receivables: -180, prosperity: 3, trust: 4 }
      },
      {
        id: 'bridge-credit',
        title: 'Use short-term credit',
        detail: 'Borrow against the expected payment. The invoice remains outstanding and the loan must be repaid.',
        outcome: 'The Crown gets immediate liquidity without changing the invoice. It has bought time, but now carries both an unpaid customer balance and a lender obligation.',
        changes: { treasury: 220, debt: 245, trust: 1 }
      }
    ]
  }
];

const INITIAL_STATE = {
  season: 1,
  treasury: 850,
  debt: 0,
  prosperity: 54,
  trade: 48,
  grain: 68,
  supplierTrust: 50,
  trust: 52,
  partnerShare: 0,
  receivables: 180,
  bridgeBuilt: false,
  completed: [],
  lastReport: null
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const clone = (value) => JSON.parse(JSON.stringify(value));

export class KingdomEconomy {
  constructor({ persist = true } = {}) {
    this.persist = persist;
    this.state = clone(INITIAL_STATE);
    if (persist) this.load();
  }

  getQuests() {
    const completed = new Set(this.state.completed);
    return FINANCE_QUESTS.map((quest) => {
      const done = completed.has(quest.id);
      const unlocked = quest.requires.every((id) => completed.has(id));
      return {
        ...quest,
        status: done ? 'completed' : unlocked ? 'available' : 'locked'
      };
    });
  }

  resolveQuest(questId, choiceId) {
    const quest = FINANCE_QUESTS.find((item) => item.id === questId);
    if (!quest) return { ok: false, reason: 'Unknown commission.' };

    const status = this.getQuests().find((item) => item.id === questId)?.status;
    if (status !== 'available') return { ok: false, reason: 'This commission is not available.' };

    const choice = quest.choices.find((item) => item.id === choiceId);
    if (!choice) return { ok: false, reason: 'That decision is not recognised.' };

    const before = this.metricSnapshot();
    for (const [key, value] of Object.entries(choice.changes)) {
      if (typeof this.state[key] === 'number' && typeof value === 'number') {
        this.state[key] += value;
      } else {
        this.state[key] = value;
      }
    }

    this.normalize();
    this.state.completed.push(questId);
    const after = this.metricSnapshot();
    const deltas = {};
    for (const key of Object.keys(after)) deltas[key] = after[key] - before[key];

    const report = {
      kind: 'quest',
      questId,
      title: quest.title,
      choiceTitle: choice.title,
      outcome: choice.outcome,
      lesson: quest.lesson,
      deltas
    };
    this.state.lastReport = report;
    this.save();
    return { ok: true, quest, choice, report };
  }

  advanceSeason() {
    const s = this.state;
    const receipts = Math.round(70 + s.trade * 1.1 + (s.bridgeBuilt ? 52 : 0) + s.grain * 0.15);
    const upkeep = Math.round(52 + s.prosperity * 0.58);
    const interest = Math.round(s.debt * 0.025);
    const guildShare = s.bridgeBuilt ? Math.round(receipts * s.partnerShare / 100) : 0;
    const net = receipts - upkeep - interest - guildShare;
    s.treasury += net;
    s.season += 1;

    let event = 'Trade moves steadily through the realm.';
    let eventDelta = 0;
    if (s.season % 4 === 0) {
      s.trade = clamp(s.trade + 6, 0, 100);
      s.prosperity = clamp(s.prosperity + 2, 0, 100);
      s.treasury += 30;
      eventDelta = 30;
      event = 'A seasonal market fair brings merchants from distant towns.';
    } else if (s.season % 3 === 0) {
      s.trade = clamp(s.trade - 5, 0, 100);
      s.treasury -= 20;
      eventDelta = -20;
      event = 'Rough weather slows the northern caravan road.';
    }

    if (s.treasury < 0) {
      s.prosperity = clamp(s.prosperity - 6, 0, 100);
      s.trust = clamp(s.trust - 4, 0, 100);
    } else if (s.treasury > 500) {
      s.prosperity = clamp(s.prosperity + 1, 0, 100);
    }

    this.normalize();
    const report = {
      kind: 'season',
      title: 'Season ' + s.season + ' report',
      receipts,
      upkeep,
      interest,
      guildShare,
      net: net + eventDelta,
      event,
      treasury: s.treasury,
      debt: s.debt
    };
    s.lastReport = report;
    this.save();
    return report;
  }

  metricSnapshot() {
    return {
      treasury: this.state.treasury,
      debt: this.state.debt,
      prosperity: this.state.prosperity,
      trade: this.state.trade
    };
  }

  normalize() {
    const s = this.state;
    s.treasury = Math.round(s.treasury);
    s.debt = Math.max(0, Math.round(s.debt));
    s.prosperity = clamp(Math.round(s.prosperity), 0, 100);
    s.trade = clamp(Math.round(s.trade), 0, 100);
    s.grain = Math.max(0, Math.round(s.grain));
    s.supplierTrust = clamp(Math.round(s.supplierTrust), 0, 100);
    s.trust = clamp(Math.round(s.trust), 0, 100);
    s.partnerShare = clamp(Math.round(s.partnerShare), 0, 60);
    s.receivables = Math.max(0, Math.round(s.receivables));
    s.season = Math.max(1, Math.round(s.season));
  }

  save() {
    if (!this.persist) return;
    try {
      globalThis.localStorage?.setItem(SAVE_KEY, JSON.stringify({
        version: 1,
        state: this.state
      }));
    } catch { /* The current session remains playable without storage. */ }
  }

  load() {
    try {
      const raw = globalThis.localStorage?.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.version !== 1 || !saved.state) return;
      const numericKeys = Object.keys(INITIAL_STATE).filter((key) => typeof INITIAL_STATE[key] === 'number');
      for (const key of numericKeys) {
        if (Number.isFinite(saved.state[key])) this.state[key] = saved.state[key];
      }
      if (typeof saved.state.bridgeBuilt === 'boolean') this.state.bridgeBuilt = saved.state.bridgeBuilt;
      if (Array.isArray(saved.state.completed)) {
        this.state.completed = saved.state.completed.filter((id) =>
          FINANCE_QUESTS.some((quest) => quest.id === id)
        );
      }
      if (saved.state.lastReport && typeof saved.state.lastReport === 'object') {
        this.state.lastReport = saved.state.lastReport;
      }
      this.normalize();
    } catch { /* Corrupt saves fall back to the initial realm. */ }
  }

  reset() {
    this.state = clone(INITIAL_STATE);
    this.save();
  }
}
