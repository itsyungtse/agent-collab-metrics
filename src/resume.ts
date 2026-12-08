import { savePaused } from "./local-data.ts";

savePaused(false);
console.log("resumed: the Stop hook classifies replies again.");
console.log("Replies sent while paused are labeled only in the session you resume in; run classify to label the rest.");
