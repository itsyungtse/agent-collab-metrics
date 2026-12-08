import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { CLASSIFY_PID_FILE, savePaused } from "./local-data.ts";

function stopRunningClassify(): void {
  if (!existsSync(CLASSIFY_PID_FILE)) return;
  const pid = Number(readFileSync(CLASSIFY_PID_FILE, "utf-8"));
  rmSync(CLASSIFY_PID_FILE, { force: true });
  // The pid file stays behind if a run crashed, and its pid may now belong to another program.
  let command = "";
  try {
    command = execFileSync("ps", ["-p", String(pid), "-o", "command="], { encoding: "utf-8" });
  } catch {
    return;
  }
  if (!command.includes("classify-all.ts")) return;
  process.kill(pid);
  console.log(`stopped classify-all (pid ${pid}); reactions.jsonl only has the replies it labeled before stopping`);
}

savePaused(true);
console.log("paused: the Stop hook no longer classifies replies. Run resume.ts to start again.");
stopRunningClassify();
