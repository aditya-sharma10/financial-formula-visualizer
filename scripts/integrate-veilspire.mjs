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

await writeFile(mainPath, main, 'utf8');

let html = await readFile(indexPath, 'utf8');
html = html.replace('<title>Veilspire</title>', '<title>Arcana — Kingdom of Capital</title>');
await writeFile(indexPath, html, 'utf8');

const packageJson = JSON.parse(await readFile(packagePath, 'utf8'));
packageJson.name = 'arcana-kingdom-of-capital';
packageJson.description = 'Arcana — a third-person fantasy kingdom and finance simulation game.';
await writeFile(packagePath, JSON.stringify(packageJson, null, 2) + '\n', 'utf8');

if (!main.includes('financeQuestBoard.update(engine.input')) {
  throw new Error('Veilspire integration verification failed.');
}
console.log('Arcana integration applied: finance quest board, kingdom economy, branding and tests.');
