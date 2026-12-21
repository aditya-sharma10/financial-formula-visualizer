import { cp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const engineRoot = path.join(root, 'engine', 'veilspire');
const srcRoot = path.join(engineRoot, 'src');
const arcanaSource = path.join(root, 'arcana-core', 'src');
const testsSource = path.join(root, 'arcana-core', 'tests');

const mainPath = path.join(srcRoot, 'main.js');
const indexPath = path.join(engineRoot, 'index.html');
const packagePath = path.join(engineRoot, 'package.json');
const browserLaunchPath = path.join(engineRoot, 'scripts', 'browser-launch.mjs');
const verifyPath = path.join(engineRoot, 'scripts', 'verify.mjs');

await cp(arcanaSource, path.join(srcRoot, 'arcana'), { recursive: true, force: true });
await cp(testsSource, path.join(engineRoot, 'tests', 'unit'), { recursive: true, force: true });

let main = await readFile(mainPath, 'utf8');
const importAnchor = "import { Plants } from './world/Plants.js';";
const importPatch = importAnchor +
  "\nimport { KingdomEconomy } from './arcana/KingdomEconomy.js';" +
  "\nimport { FinanceQuestBoard } from './arcana/FinanceQuestBoard.js';";

if (!main.includes("import { KingdomEconomy }")) {
  if (!main.includes(importAnchor)) throw new Error('Veilspire integration: import anchor not found.');
  main = main.replace(importAnchor, importPatch);
}

const questAnchor = 'const quests = new QuestSystem(container, player, npcs, engine.input);';
const questPatch = questAnchor +
  "\nconst kingdomEconomy = new KingdomEconomy();" +
  "\nconst financeQuestBoard = new FinanceQuestBoard(container, {" +
  "\n  economy: kingdomEconomy," +
  "\n  onReward: (title) => {" +
  "\n    progression.addXp(140, 'quest');" +
  "\n    inventory.addCrowns(45);" +
  "\n    hud.banner('COUNCIL COMMISSION COMPLETE', title);" +
  "\n  }," +
  "\n  onToast: (message) => hud.toast(message)," +
  "\n});";

if (!main.includes('const financeQuestBoard = new FinanceQuestBoard')) {
  if (!main.includes(questAnchor)) throw new Error('Veilspire integration: quest-system anchor not found.');
  main = main.replace(questAnchor, questPatch);
}

const inputAnchor = 'engine.input.suspended = dialogue.active || shop.open || charPanel.open;';
const inputPatch = "financeQuestBoard.update(engine.input, !dialogue.active && !shop.open && !charPanel.open);\n" +
  "    engine.input.suspended = dialogue.active || shop.open || charPanel.open || financeQuestBoard.open;";

if (!main.includes('financeQuestBoard.update(engine.input')) {
  if (!main.includes(inputAnchor)) throw new Error('Veilspire integration: input-suspension anchor not found.');
  main = main.replace(inputAnchor, inputPatch);
}

const debugAnchor = "worldState,\n    equipment,";
const debugPatch = "worldState, financeQuestBoard,\n    equipment,";
if (!main.includes('worldState, financeQuestBoard,')) {
  if (!main.includes(debugAnchor)) throw new Error('Veilspire integration: development inspection anchor not found.');
  main = main.replace(debugAnchor, debugPatch);
}

await writeFile(mainPath, main, 'utf8');

let browserLaunch = await readFile(browserLaunchPath, 'utf8');
browserLaunch = browserLaunch.replace("state.title === 'Veilspire'", "state.title === 'Arcana — Kingdom of Capital'");

const browserAnchor = "      const controlRoot = document.querySelector('#mobile-controls');";
const browserPatch = "      const financeTrigger = document.querySelector('.arcana-ledger-trigger');\n" +
  "      const financeBoardPresent = !!financeTrigger && !!window.__game.financeQuestBoard;\n" +
  "      financeTrigger?.click();\n" +
  "      const financeBoardOpens = document.querySelector('.arcana-finance-overlay')?.classList.contains('open') === true;\n" +
  "      const financeChoiceCount = document.querySelectorAll('.arcana-finance-choice').length;\n" +
  "      document.querySelector('.arcana-finance-close')?.click();\n" +
  browserAnchor;
if (!browserLaunch.includes('const financeBoardPresent')) {
  if (!browserLaunch.includes(browserAnchor)) throw new Error('Veilspire integration: browser smoke-test anchor not found.');
  browserLaunch = browserLaunch.replace(browserAnchor, browserPatch);
}

const stateAnchor = "        title: document.title,\n        hasCanvas:";
const statePatch = "        title: document.title,\n        financeBoardPresent,\n        financeBoardOpens,\n        financeChoiceCount,\n        hasCanvas:";
if (!browserLaunch.includes('financeChoiceCount,')) {
  if (!browserLaunch.includes(stateAnchor)) throw new Error('Veilspire integration: browser result anchor not found.');
  browserLaunch = browserLaunch.replace(stateAnchor, statePatch);
}

const passAnchor = "      && state.hasCanvas\n      && (!state.respawn";
const passPatch = "      && state.hasCanvas\n      && state.financeBoardPresent\n      && state.financeBoardOpens\n      && state.financeChoiceCount >= 3\n      && (!state.respawn";
if (!browserLaunch.includes('state.financeChoiceCount >= 3')) {
  if (!browserLaunch.includes(passAnchor)) throw new Error('Veilspire integration: browser pass-condition anchor not found.');
  browserLaunch = browserLaunch.replace(passAnchor, passPatch);
}
await writeFile(browserLaunchPath, browserLaunch, 'utf8');

// Keep the upstream verifier intact except for CI reliability and diagnostics.
// Playwright checks six desktop/mobile profiles, so the former 90-second
// parent timeout could kill a healthy but slower CI run before it finished.
let verify = await readFile(verifyPath, 'utf8');
const spawnAnchor = `  const result = spawnSync(command, args, {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, ...options.env },
    maxBuffer: 20 * 1024 * 1024,
    ...options,
  });
  const log = \`\${result.stdout || ''}\${result.stderr || ''}\\nexit=\${result.status}\\n\`;
`;
const spawnPatch = `  const { env: extraEnv, ...spawnOptions } = options;
  const result = spawnSync(command, args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
    ...spawnOptions,
    env: { ...process.env, ...extraEnv },
  });
  const log = \`\${result.stdout || ''}\${result.stderr || ''}\${result.error ? \`\\nspawnError=\${result.error.stack || result.error}\` : ''}\\nexit=\${result.status}\\nsignal=\${result.signal ?? 'none'}\\n\`;
`;
if (!verify.includes(spawnAnchor)) {
  if (!verify.includes('const { env: extraEnv, ...spawnOptions } = options;')) {
    throw new Error('Arcana integration: verifier spawn-options anchor not found.');
  }
} else {
  verify = verify.replace(spawnAnchor, spawnPatch);
}
const timeoutAnchor = "      timeout: 90000,";
if (verify.includes(timeoutAnchor)) {
  verify = verify.replace(timeoutAnchor, "      timeout: 240000,");
} else if (!verify.includes("timeout: 240000,")) {
  throw new Error('Arcana integration: browser timeout anchor not found.');
}
await writeFile(verifyPath, verify, 'utf8');


let html = await readFile(indexPath, 'utf8');
html = html.replace('<title>Veilspire</title>', '<title>Arcana — Kingdom of Capital</title>');
await writeFile(indexPath, html, 'utf8');

const packageJson = JSON.parse(await readFile(packagePath, 'utf8'));
packageJson.name = 'arcana-kingdom-of-capital';
packageJson.description = 'Arcana — a third-person fantasy kingdom and finance simulation game.';
await writeFile(packagePath, JSON.stringify(packageJson, null, 2) + '\n', 'utf8');

if (!main.includes('financeQuestBoard.update(engine.input')) throw new Error('Arcana input hook missing.');
if (!main.includes('worldState, financeQuestBoard,')) throw new Error('Arcana inspector reference missing.');
if (!browserLaunch.includes('state.financeChoiceCount >= 3')) throw new Error('Arcana browser smoke test patch missing.');
console.log('Arcana integrated; finance quest board and browser smoke test are wired.');
