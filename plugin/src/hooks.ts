import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-entry";
import { detectTaskType } from "./ruleDetector.js";
import { buildLogEntry, writeRouterLog } from "./logging.js";
import { defaultTeacherRouterConfig } from "./config.js";
import type { TeacherRouterConfig, RouteDecision } from "./types.js";

function resolveConfig(pluginConfig: Record<string, unknown>): TeacherRouterConfig {
  const user = (pluginConfig.router ?? {}) as Partial<TeacherRouterConfig>;
  return {
    enabled: user.enabled ?? defaultTeacherRouterConfig.enabled,
    taskTypes: user.taskTypes ?? defaultTeacherRouterConfig.taskTypes,
    targets: { ...defaultTeacherRouterConfig.targets, ...(user.targets ?? {}) },
    ruleMiss: user.ruleMiss ?? defaultTeacherRouterConfig.ruleMiss,
    fallback: user.fallback ?? defaultTeacherRouterConfig.fallback,
  };
}

function detectWithCodexTrigger(prompt: string, config: TeacherRouterConfig): RouteDecision {
  // Milestone 1 requires a real codex route test. Keep this as a narrow
  // coding trigger outside the 12 teacher taskTypes instead of broadening
  // teacher classifications.
  if (/\b(refactor|typescript|javascript|tsx|jsx|code|coding|bugfix|debug code)\b/i.test(prompt)) {
    const target = config.targets.codex;
    return {
      matched: true,
      taskTypeId: "codex-coding",
      tier: "codex",
      provider: target.provider,
      model: target.model,
      reason: "codex trigger: refactor/typescript/code",
      confidence: "high",
    };
  }
  return detectTaskType(prompt, config.taskTypes);
}

function routePrompt(api: OpenClawPluginApi, prompt: string, hookName: string) {
  const config = resolveConfig((api.pluginConfig ?? {}) as Record<string, unknown>);
  if (!config.enabled) return;
  if (!prompt.trim()) return;

  const decision = detectWithCodexTrigger(prompt, config);
  const target = config.targets[decision.tier] ?? config.fallback;
  const configShape = "providerOverride + modelOverride";

  api.logger.info(
    `[teacher-router] ROUTE hook=${hookName} taskType=${decision.taskTypeId ?? "ruleMiss"} tier=${decision.tier} → ${target.provider}/${target.model}`,
  );

  try {
    writeRouterLog(buildLogEntry({
      prompt,
      matchedTaskType: decision.taskTypeId,
      matchReason: decision.reason,
      ruleConfidence: decision.confidence,
      selectedTier: decision.tier,
      selectedProvider: target.provider,
      selectedModel: target.model,
      configShape,
      fallbackTriggered: false,
      retryReason: null,
      effectiveModelProof: `hook: ${hookName} → ${target.provider}/${target.model}`,
    }));
  } catch (logErr) {
    api.logger.warn(`[teacher-router] Failed to write log: ${String(logErr)}`);
  }

  return {
    providerOverride: target.provider,
    modelOverride: target.model,
  };
}

export function registerHooks(api: OpenClawPluginApi): void {
  api.on("before_model_resolve", async (event) => {
    try {
      return routePrompt(api, String(event.prompt ?? ""), "before_model_resolve");
    } catch (err) {
      api.logger.error(`[teacher-router] Error in before_model_resolve: ${String(err)}`);
    }
  }, { priority: 100 });

  // Compatibility safety net. Some runner paths still honor legacy model
  // override via before_agent_start.
  api.on("before_agent_start", async (event) => {
    try {
      return routePrompt(api, String(event.prompt ?? ""), "before_agent_start");
    } catch (err) {
      api.logger.error(`[teacher-router] Error in before_agent_start: ${String(err)}`);
    }
  }, { priority: 100 });

  api.on("model_call_started", async (event, ctx) => {
    try {
      api.logger.info(
        `[teacher-router] EFFECTIVE model=${event.provider}/${event.model} session=${ctx.sessionKey ?? "?"}`,
      );
    } catch {
      // Best-effort
    }
  });
}
