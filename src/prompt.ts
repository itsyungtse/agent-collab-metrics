import { existsSync, readFileSync } from "node:fs";
import { CLAUDE_INSTRUCTIONS_FILE } from "./local-data.ts";
import { readRulesBlock, rulesPrompt } from "./rules-block.ts";

const instructions = existsSync(CLAUDE_INSTRUCTIONS_FILE) ? readFileSync(CLAUDE_INSTRUCTIONS_FILE, "utf-8") : "";
const rules = readRulesBlock(instructions);
if (rules) {
  console.log(rulesPrompt(rules));
} else {
  console.error(`no agent-collab-metrics rules in ${CLAUDE_INSTRUCTIONS_FILE} yet. Run /agent-collab-metrics rules first.`);
  process.exitCode = 1;
}
