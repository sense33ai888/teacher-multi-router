// src/logging.ts
import { appendFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
var HOME = process.env.HOME ?? "/tmp";
var LOG_DIR = join(HOME, ".openclaw", "agents", "yuna-agent", "router-logs");
function ensureLogDir() {
  mkdirSync(LOG_DIR, { recursive: true });
}
function todayFilename() {
  const d = /* @__PURE__ */ new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return join(LOG_DIR, `${yyyy}-${mm}-${dd}.json`);
}
function writeRouterLog(entry) {
  ensureLogDir();
  appendFileSync(todayFilename(), JSON.stringify(entry) + "\n", "utf-8");
}
function buildLogEntry(params) {
  return {
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    promptHash: createHash("sha256").update(params.prompt).digest("hex").slice(0, 16),
    promptExcerpt: params.prompt.slice(0, 80).replace(/\n/g, " ").trim(),
    matchedTaskType: params.matchedTaskType,
    matchReason: params.matchReason,
    ruleConfidence: params.ruleConfidence,
    selectedTier: params.selectedTier,
    selectedProvider: params.selectedProvider,
    selectedModel: params.selectedModel,
    configShape: params.configShape,
    fallbackTriggered: params.fallbackTriggered,
    retryReason: params.retryReason,
    effectiveModelProof: params.effectiveModelProof
  };
}
export {
  buildLogEntry,
  writeRouterLog
};
