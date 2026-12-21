const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

const formatNumber = (value) => typeof value === 'number' ? Math.round(value).toLocaleString('en-US') : String(value);

export class FinanceQuestBoard {
  constructor(container, { economy, onReward = null, onToast = null } = {}) {
    if (!economy) throw new Error('FinanceQuestBoard requires a KingdomEconomy instance.');
    this.economy = economy;
    this.onReward = onReward;
    this.onToast = onToast;
    this.open = false;
    this.selectedId = economy.getQuests().find((quest) => quest.status === 'available')?.id || 'winter-granary';

    this.root = document.createElement('div');
    this.root.className = 'arcana-finance-root';
    this.root.innerHTML = this.template();
    container.appendChild(this.root);

    this.trigger = this.root.querySelector('.arcana-ledger-trigger');
    this.overlay = this.root.querySelector('.arcana-finance-overlay');
    this.metrics = this.root.querySelector('.arcana-finance-metrics');
    this.questList = this.root.querySelector('.arcana-finance-quests');
    this.root.addEventListener('click', (event) => this.handleClick(event));
    this.render();
  }

  template() {
    return [
      '<style>',
      '.arcana-ledger-trigger{position:absolute;z-index:90;top:62px;right:26px;border:1px solid rgba(218,190,130,.52);border-radius:999px;background:rgba(10,14,22,.78);color:#f1dfb7;padding:9px 15px;font:12px Georgia,serif;letter-spacing:1.8px;cursor:pointer;box-shadow:0 5px 22px rgba(0,0,0,.3);backdrop-filter:blur(10px);pointer-events:auto}',
      '.arcana-ledger-trigger:hover{background:rgba(48,38,28,.92);border-color:#efd59b}',
      '.arcana-ledger-trigger kbd{margin-left:8px;color:#aeb9c8;font:10px Georgia,serif}',
      '.arcana-finance-overlay{position:absolute;z-index:120;inset:0;display:none;align-items:center;justify-content:center;padding:24px;background:radial-gradient(ellipse at 50% 25%,rgba(30,37,51,.74),rgba(3,6,12,.92));backdrop-filter:blur(8px);pointer-events:auto;color:#e9e2d3;font-family:Georgia,serif}',
      '.arcana-finance-overlay.open{display:flex}',
      '.arcana-finance-panel{width:min(1080px,96vw);max-height:min(760px,92vh);overflow:hidden;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;border:1px solid rgba(205,177,120,.48);border-radius:18px;background:linear-gradient(145deg,rgba(25,29,37,.98),rgba(10,14,21,.98));box-shadow:0 30px 90px rgba(0,0,0,.65),inset 0 1px rgba(255,255,255,.06)}',
      '.arcana-finance-head{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:20px 24px 15px;border-bottom:1px solid rgba(205,177,120,.2)}',
      '.arcana-finance-kicker{color:#c5a66e;font-size:10px;letter-spacing:3.5px;text-transform:uppercase;margin-bottom:5px}',
      '.arcana-finance-title{color:#f3e5c6;font-size:clamp(21px,3vw,31px);letter-spacing:1px}',
      '.arcana-finance-subtitle{color:#aeb4bd;font:12px/1.5 system-ui,sans-serif;margin-top:5px}',
      '.arcana-finance-close{border:1px solid rgba(255,255,255,.17);border-radius:50%;width:36px;height:36px;background:rgba(255,255,255,.05);color:#e5d5b7;font-size:21px;cursor:pointer}',
      '.arcana-finance-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:14px 20px;border-bottom:1px solid rgba(255,255,255,.08)}',
      '.arcana-finance-metric{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);border-radius:11px;padding:10px 13px}',
      '.arcana-finance-metric span{display:block;color:#9da8b8;font:10px system-ui,sans-serif;letter-spacing:1.5px;text-transform:uppercase}',
      '.arcana-finance-metric strong{display:block;margin-top:5px;color:#f2dfb5;font-size:21px;font-weight:normal}',
      '.arcana-finance-metric small{color:#8b98a8;font:10px system-ui,sans-serif}',
      '.arcana-finance-body{min-height:0;display:grid;grid-template-columns:245px minmax(0,1fr)}',
      '.arcana-finance-side{padding:16px 13px;border-right:1px solid rgba(255,255,255,.08);overflow:auto}',
      '.arcana-finance-side-title{color:#c5a66e;font-size:10px;letter-spacing:2.5px;text-transform:uppercase;padding:0 9px 10px}',
      '.arcana-finance-quest{display:block;width:100%;text-align:left;padding:12px 11px;margin:0 0 8px;border-radius:10px;border:1px solid transparent;background:rgba(255,255,255,.025);color:#dcd8cf;cursor:pointer}',
      '.arcana-finance-quest:hover{background:rgba(255,255,255,.06)}',
      '.arcana-finance-quest.selected{border-color:rgba(203,169,103,.55);background:rgba(172,132,65,.12)}',
      '.arcana-finance-quest.locked{opacity:.42;cursor:default}',
      '.arcana-finance-quest strong{display:block;font:14px Georgia,serif;margin-bottom:5px}',
      '.arcana-finance-quest small{color:#9ca7b5;font:10px system-ui,sans-serif;letter-spacing:.6px}',
      '.arcana-finance-detail{min-width:0;overflow:auto;padding:22px clamp(17px,3vw,34px)}',
      '.arcana-finance-chapter{color:#c5a66e;font:10px system-ui,sans-serif;letter-spacing:2px;text-transform:uppercase}',
      '.arcana-finance-h2{font-size:clamp(22px,3vw,30px);font-weight:normal;color:#f2e4c7;margin:8px 0 12px}',
      '.arcana-finance-concept{display:inline-block;border:1px solid rgba(180,151,99,.42);color:#d7bd8b;border-radius:999px;padding:5px 10px;font:10px system-ui,sans-serif;letter-spacing:.8px}',
      '.arcana-finance-copy{color:#c1c7ce;font:14px/1.72 system-ui,sans-serif;max-width:720px;margin:16px 0 10px}',
      '.arcana-finance-prompt{color:#f1dfb7;font:16px/1.55 Georgia,serif;margin:18px 0 13px}',
      '.arcana-finance-choice{display:grid;grid-template-columns:32px minmax(0,1fr);gap:12px;width:100%;padding:13px;margin:0 0 9px;text-align:left;color:#e9e2d3;border:1px solid rgba(255,255,255,.12);border-radius:11px;background:rgba(255,255,255,.035);cursor:pointer}',
      '.arcana-finance-choice:hover{border-color:rgba(218,184,119,.62);background:rgba(150,111,54,.12);transform:translateY(-1px)}',
      '.arcana-finance-choice .sigil{color:#c5a66e;font-size:20px;text-align:center;padding-top:2px}',
      '.arcana-finance-choice strong{display:block;font:15px Georgia,serif;margin-bottom:5px;color:#f1e2c4}',
      '.arcana-finance-choice small{display:block;font:12px/1.55 system-ui,sans-serif;color:#aeb7c2}',
      '.arcana-finance-report{border:1px solid rgba(149,190,145,.32);border-radius:12px;padding:17px;background:rgba(65,110,72,.09);margin-top:16px}',
      '.arcana-finance-report h3{color:#d7dfc2;font:16px Georgia,serif;margin-bottom:8px}',
      '.arcana-finance-report p{color:#bfc9c2;font:12px/1.65 system-ui,sans-serif;margin:7px 0}',
      '.arcana-finance-report .lesson{color:#e6d6b3;border-top:1px solid rgba(255,255,255,.1);padding-top:10px;margin-top:12px}',
      '.arcana-finance-deltas{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}',
      '.arcana-finance-deltas span{border-radius:999px;padding:5px 8px;background:rgba(255,255,255,.07);color:#c9d5c5;font:10px system-ui,sans-serif}',
      '.arcana-finance-locked{margin-top:24px;padding:18px;border:1px dashed rgba(255,255,255,.17);border-radius:12px;color:#aeb7c2;font:13px/1.7 system-ui,sans-serif}',
      '.arcana-finance-foot{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:13px 20px;border-top:1px solid rgba(255,255,255,.09);background:rgba(0,0,0,.12)}',
      '.arcana-finance-foot small{color:#929daa;font:11px/1.5 system-ui,sans-serif}',
      '.arcana-finance-action{border:1px solid rgba(206,171,105,.55);border-radius:9px;padding:10px 15px;background:linear-gradient(180deg,rgba(143,105,49,.32),rgba(88,63,31,.28));color:#f0dfbd;font:12px Georgia,serif;letter-spacing:.7px;cursor:pointer}',
      '.arcana-finance-action:hover{background:rgba(165,123,58,.45)}',
      '@media(max-width:720px){.arcana-finance-overlay{padding:7px}.arcana-finance-panel{width:100%;max-height:96vh;border-radius:12px}.arcana-finance-body{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.arcana-finance-side{display:flex;gap:7px;padding:9px;border-right:0;border-bottom:1px solid rgba(255,255,255,.08);overflow-x:auto}.arcana-finance-side-title{display:none}.arcana-finance-quest{min-width:145px;margin:0}.arcana-finance-metrics{gap:6px;padding:9px}.arcana-finance-metric{padding:8px}.arcana-finance-metric strong{font-size:16px}.arcana-finance-detail{padding:15px}.arcana-finance-subtitle{display:none}.arcana-ledger-trigger{top:58px;right:12px;font-size:10px;padding:8px 10px}}',
      '</style>',
      '<button class="arcana-ledger-trigger" type="button" data-action="open">ROYAL EXCHANGE <kbd>J</kbd></button>',
      '<div class="arcana-finance-overlay" aria-hidden="true">',
      '<section class="arcana-finance-panel" role="dialog" aria-modal="true" aria-label="Royal Exchange finance quests">',
      '<header class="arcana-finance-head"><div><div class="arcana-finance-kicker">The Kingdom of Capital · Council missions</div><div class="arcana-finance-title">The Royal Exchange</div><div class="arcana-finance-subtitle">No equations to memorise. Make the call, watch the realm react, and learn from the result.</div></div><button class="arcana-finance-close" type="button" data-action="close" aria-label="Close">×</button></header>',
      '<div class="arcana-finance-metrics"></div>',
      '<div class="arcana-finance-body"><aside class="arcana-finance-side"><div class="arcana-finance-side-title">Council commissions</div><div class="arcana-finance-quests"></div></aside><main class="arcana-finance-detail"></main></div>',
      '<footer class="arcana-finance-foot"><small>Press J to open or close · Esc to leave the council · Progress saves in this browser</small><button class="arcana-finance-action" type="button" data-action="advance">ADVANCE THE SEASON →</button></footer>',
      '</section></div>'
    ].join('');
  }

  handleClick(event) {
    const button = event.target.closest('[data-action]');
    if (!button || !this.root.contains(button)) return;
    const action = button.dataset.action;

    if (action === 'open') this.setOpen(true);
    if (action === 'close') this.setOpen(false);
    if (action === 'select') {
      const quest = button.dataset.quest;
      if (quest) {
        this.selectedId = quest;
        this.render();
      }
    }
    if (action === 'resolve') {
      const result = this.economy.resolveQuest(button.dataset.quest, button.dataset.choice);
      if (result.ok) {
        this.onReward?.(result.quest.title);
        this.onToast?.('Council decision recorded.');
        this.render();
      } else {
        this.onToast?.(result.reason);
      }
    }
    if (action === 'advance') {
      const report = this.economy.advanceSeason();
      this.onToast?.(report.event);
      this.render();
    }
  }

  update(input, canOpen = true) {
    if (!input) return;
    if (input.wasPressed('KeyJ') && canOpen) this.setOpen(!this.open);
    else if (this.open && input.wasPressed('Escape')) this.setOpen(false);
  }

  setOpen(value) {
    this.open = !!value;
    this.overlay.classList.toggle('open', this.open);
    this.overlay.setAttribute('aria-hidden', String(!this.open));
    this.render();
  }

  render() {
    if (!this.root.isConnected) return;
    const state = this.economy.state;
    this.metrics.innerHTML = [
      this.metric('TREASURY', state.treasury, 'spendable silver'),
      this.metric('DEBT', state.debt, 'outstanding obligations'),
      this.metric('PROSPERITY', state.prosperity + '%', 'realm confidence'),
      this.metric('TRADE', state.trade + '%', 'market activity')
    ].join('');

    const quests = this.economy.getQuests();
    this.questList.innerHTML = quests.map((quest) => {
      const status = quest.status === 'completed' ? '✓ COMPLETE' : quest.status === 'locked' ? 'LOCKED' : 'AVAILABLE';
      return '<button type="button" class="arcana-finance-quest ' +
        (quest.id === this.selectedId ? 'selected ' : '') +
        (quest.status === 'locked' ? 'locked' : '') +
        '" data-action="select" data-quest="' + escapeHtml(quest.id) + '"' +
        (quest.status === 'locked' ? ' disabled' : '') + '>' +
        '<strong>' + escapeHtml(quest.title) + '</strong>' +
        '<small>' + escapeHtml(quest.chapter) + ' · ' + status + '</small></button>';
    }).join('');

    const selected = quests.find((quest) => quest.id === this.selectedId) || quests[0];
    const detail = this.root.querySelector('.arcana-finance-detail');
    if (!selected) {
      detail.innerHTML = '<div class="arcana-finance-locked">No commissions are available.</div>';
      return;
    }

    if (selected.status === 'locked') {
      detail.innerHTML = '<div class="arcana-finance-chapter">' + escapeHtml(selected.chapter) + '</div>' +
        '<h2 class="arcana-finance-h2">' + escapeHtml(selected.title) + '</h2>' +
        '<div class="arcana-finance-locked">Complete the earlier council missions to unlock this commission.</div>';
      return;
    }

    if (selected.status === 'completed') {
      const report = state.lastReport?.questId === selected.id ? state.lastReport : null;
      detail.innerHTML = '<div class="arcana-finance-chapter">' + escapeHtml(selected.chapter) + ' · COMPLETE</div>' +
        '<h2 class="arcana-finance-h2">' + escapeHtml(selected.title) + '</h2>' +
        '<span class="arcana-finance-concept">' + escapeHtml(selected.concept) + '</span>' +
        '<div class="arcana-finance-report"><h3>' + (report ? escapeHtml(report.choiceTitle) : 'Commission completed') + '</h3>' +
        '<p>' + escapeHtml(report?.outcome || 'The decision has been recorded in the kingdom archive.') + '</p>' +
        '<p class="lesson"><strong>What this teaches:</strong> ' + escapeHtml(selected.lesson) + '</p></div>';
      return;
    }

    const choices = selected.choices.map((choice, index) =>
      '<button type="button" class="arcana-finance-choice" data-action="resolve" data-quest="' +
      escapeHtml(selected.id) + '" data-choice="' + escapeHtml(choice.id) + '">' +
      '<span class="sigil">' + ['Ⅰ', 'Ⅱ', 'Ⅲ'][index % 3] + '</span><span>' +
      '<strong>' + escapeHtml(choice.title) + '</strong><small>' +
      escapeHtml(choice.detail) + '</small></span></button>'
    ).join('');

    detail.innerHTML = '<div class="arcana-finance-chapter">' + escapeHtml(selected.chapter) + '</div>' +
      '<h2 class="arcana-finance-h2">' + escapeHtml(selected.title) + '</h2>' +
      '<span class="arcana-finance-concept">' + escapeHtml(selected.concept) + '</span>' +
      '<p class="arcana-finance-copy">' + escapeHtml(selected.brief) + '</p>' +
      '<p class="arcana-finance-prompt">' + escapeHtml(selected.prompt) + '</p>' +
      choices;
  }

  metric(label, value, note) {
    return '<div class="arcana-finance-metric"><span>' + escapeHtml(label) +
      '</span><strong>' + escapeHtml(formatNumber(value)) + '</strong><small>' +
      escapeHtml(note) + '</small></div>';
  }

  dispose() {
    this.root.remove();
  }
}
