import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/plugin-entry";
import { teacherRouterConfigSchema } from "./src/config.js";
import { registerHooks } from "./src/hooks.js";

export default definePluginEntry({
  id: "teacher-router",
  name: "Teacher Router",
  description: "Rule-based task-type router for Yuna. Classifies 12 teacher taskTypes and routes to openai-codex low/mid/high/codex targets.",
  configSchema: teacherRouterConfigSchema,

  register(api: OpenClawPluginApi) {
    registerHooks(api);

    api.logger.info("");
    api.logger.info("  ╔══════════════════════════════════════════╗");
    api.logger.info("  ║  🎓 Teacher Router v1 — Ready!          ║");
    api.logger.info("  ║  12 taskTypes · rule-only · openai-codex ║");
    api.logger.info("  ╚══════════════════════════════════════════╝");
    api.logger.info("");
    api.logger.info("[teacher-router] Low  → openai-codex/gpt-5.4-mini");
    api.logger.info("[teacher-router] Mid  → openai-codex/gpt-5.4");
    api.logger.info("[teacher-router] High → openai-codex/gpt-5.5");
    api.logger.info("[teacher-router] Codex→ openai-codex/gpt-5.3-codex");
    api.logger.info("[teacher-router] Plugin initialized ✓");
  },
});
