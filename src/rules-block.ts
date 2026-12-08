const BLOCK_START = "<!-- agent-collab-metrics:start -->";
const BLOCK_END = "<!-- agent-collab-metrics:end -->";

export function replaceRulesBlock(instructions: string, rules: string): string {
  const block = `${BLOCK_START}\n${rules.trim()}\n${BLOCK_END}`;
  const blockStartIndex = instructions.indexOf(BLOCK_START);
  const blockEndIndex = instructions.indexOf(BLOCK_END);
  if (blockStartIndex !== -1 && blockEndIndex > blockStartIndex) {
    return instructions.slice(0, blockStartIndex) + block + instructions.slice(blockEndIndex + BLOCK_END.length);
  }
  const existingInstructions = instructions.trimEnd();
  return existingInstructions ? `${existingInstructions}\n\n${block}\n` : `${block}\n`;
}

export function readRulesBlock(instructions: string): string | null {
  const blockStartIndex = instructions.indexOf(BLOCK_START);
  const blockEndIndex = instructions.indexOf(BLOCK_END);
  if (blockStartIndex === -1 || blockEndIndex < blockStartIndex) return null;
  return instructions.slice(blockStartIndex + BLOCK_START.length, blockEndIndex).trim();
}

export function rulesPrompt(rules: string): string {
  // The heading only makes sense inside CLAUDE.md; the prompt gets its own opening sentence instead.
  const rulesWithoutHeading = rules.replace(/^#+ .*\n+/, "").trim();
  return (
    "Follow these rules for the rest of this conversation. " +
    "They come from the mistakes I had to correct in my past conversations with coding agents.\n\n" +
    rulesWithoutHeading
  );
}
