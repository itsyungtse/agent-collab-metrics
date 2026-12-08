import { appendFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { readSessions } from "./claude-code.ts";
import { CLASSIFY_PID_FILE, PROJECTS_DIRECTORY, REACTIONS_FILE, readModelName } from "./local-data.ts";
import { collectPromptsAfterReplies, reactionRecord } from "./reaction-classifier.ts";

const PROGRESS_INTERVAL = 100;

const { values: options, positionals } = parseArgs({ options: { latest: { type: "string" } }, allowPositionals: true });
const outputFile = positionals[0] ?? REACTIONS_FILE;
const modelName = readModelName();
mkdirSync(dirname(outputFile), { recursive: true });
writeFileSync(outputFile, "");
// stop.ts reads this file to end a run that is still going.
writeFileSync(CLASSIFY_PID_FILE, String(process.pid));
const allPrompts = readSessions(PROJECTS_DIRECTORY)
  .flatMap(collectPromptsAfterReplies)
  .sort((left, right) => left.promptTime.getTime() - right.promptTime.getTime());
const promptsToClassify = options.latest ? allPrompts.slice(-Number(options.latest)) : allPrompts;
const startedAt = Date.now();
try {
  for (const [index, promptWithReply] of promptsToClassify.entries()) {
    appendFileSync(outputFile, JSON.stringify(await reactionRecord(promptWithReply, modelName)) + "\n");
    if ((index + 1) % PROGRESS_INTERVAL === 0) {
      console.log(`${index + 1}/${promptsToClassify.length} ${Math.round((Date.now() - startedAt) / 1000)}s`);
    }
  }
} finally {
  rmSync(CLASSIFY_PID_FILE, { force: true });
}
console.log(`done: ${promptsToClassify.length} records in ${outputFile}`);
