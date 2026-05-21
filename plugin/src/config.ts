import type { TeacherRouterConfig, TeacherTaskType, Tier } from "./types.js";

// ── 12 teacher taskTypes with keywords + patterns (rule-only) ──

export const teacherTaskTypes: TeacherTaskType[] = [
  // HIGH tier (5)
  {
    id: "rubric-judgement",
    description: "Rubric-based marking / R1-R6 / e-asTTle judgement",
    tier: "high",
    keywords: ["rubric", "R1", "R2", "R3", "R4", "R5", "R6", "e-asTTle", "marking", "scoring criteria", "judgement rubric", "achievement standard", "marking rubric"],
    patterns: ["(?i)rubric", "(?i)R[1-6]", "(?i)e-asTTle", "(?i)marking\\s+(guide|decision|rubric)", "(?i)scoring\\s+(criteria|guide)", "(?i)achievement\\s+standard", "(?i)judgement\\s+(rubric|criteria)"],
  },
  {
    id: "curriculum-mapping",
    description: "Phase / NZC / Year 0-8 / 1B/1P/1A curriculum codes",
    tier: "high",
    keywords: ["NZC", "curriculum", "phase", "Year 0-8", "1B", "1P", "1A", "progress outcome", "curriculum level", "NZ Curriculum", "Te Mātaiaho"],
    patterns: ["(?i)NZC", "(?i)curriculum\\s+(map|level|progress)", "(?i)phase\\s+[1-3]", "(?i)progress\\s+outcome", "(?i)Year\\s+[0-8]", "(?i)1[ABP]", "(?i)Te\\s+Mātaiaho"],
  },
  {
    id: "cross-group-differentiation",
    description: "Porohita / Whetū / group-level differentiation",
    tier: "high",
    keywords: ["Porohita", "Whetū", "group level", "differentiation", "ability group", "cross-group", "maths group", "reading group", "writing group"],
    patterns: ["(?i)Porohita", "(?i)Whetū", "(?i)(cross|ability)\\s*group", "(?i)differentiat", "(?i)group\\s+(level|adjust)"],
  },
  {
    id: "failure-diagnosis",
    description: "CDP / MCP handshake fail / opencli fail diagnosis",
    tier: "high",
    keywords: ["CDP", "Not allowed", "MCP handshake", "opencli", "fail", "diagnosis", "troubleshoot", "error log", "debug plugin"],
    patterns: ["(?i)CDP", "(?i)Not\\s+allowed", "(?i)MCP\\s+handshake", "(?i)opencli\\s+fail", "(?i)(diagnos|troubleshoot|debug)\\s+(error|fail|crash)"],
  },
  {
    id: "final-review-before-teacher-facing",
    description: "VBC / before deliver / final review before teacher sees output",
    tier: "high",
    keywords: ["VBC", "before deliver", "final review", "teacher facing", "ready to send", "final check", "quality review"],
    patterns: ["(?i)VBC", "(?i)before\\s+(deliver|send|release)", "(?i)final\\s+(review|check|polish)", "(?i)teacher\\s+facing", "(?i)ready\\s+to\\s+(send|deliver|present)"],
  },

  // MID tier (4)
  {
    id: "content-generation-classroom-facing",
    description: "Lesson plan / homework / worksheet / reporting guide",
    tier: "mid",
    keywords: ["lesson plan", "homework", "worksheet", "reporting guide", "classroom content", "teaching resource", "activity sheet", "unit plan", "weekly plan"],
    patterns: ["(?i)lesson\\s+plan", "(?i)homework", "(?i)worksheet", "(?i)reporting\\s+guide", "(?i)activity\\s+sheet", "(?i)unit\\s+plan", "(?i)teaching\\s+resource"],
  },
  {
    id: "spreadsheet-schema",
    description: "Sheets / tab / header / Year X Reading/Writing/Maths tracker",
    tier: "mid",
    keywords: ["Sheets", "tab", "header", "Year X", "Reading", "Writing", "Maths", "spreadsheet", "tracker", "Google Sheets"],
    patterns: ["(?i)(spreadsheet|sheets?\\s+tab|header\\s+row)", "(?i)Year\\s+\\d+\\s+(Reading|Writing|Maths)", "(?i)tracker\\s+(template|spreadsheet)", "(?i)Google\\s+Sheets"],
  },
  {
    id: "ocr-student-handwriting",
    description: "Scanned student writing / PDFKit per-page OCR",
    tier: "mid",
    keywords: ["scanned", "student writing", "PDFKit", "OCR", "handwriting", "per-page", "scan", "image text", "extract text from image"],
    patterns: ["(?i)OCR", "(?i)(scanned|scan)\\s+(student|writing|handwriting|document)", "(?i)PDFKit", "(?i)handwriting\\s+(recognition|sample)", "(?i)extract\\s+text\\s+from\\s+(image|photo|scan)"],
  },
  {
    id: "pre-exec-confirm-text",
    description: '"我准备给你做" / "I\'m about to" pre-exec confirm text',
    tier: "mid",
    keywords: ["我准备给你做", "I'm about to", "I am about to", "将要", "即将", "准备做", "confirmation", "pre-exec"],
    patterns: ["(?i)(准备|将要|即将)\\s*(给|做|生成|创建)", "(?i)I'?m?\\s*about\\s+to", "(?i)before\\s+(I|we)\\s+(start|begin|do)"],
  },

  // LOW tier (3)
  {
    id: "vault-read-search",
    description: "Vault read/list / fork-journal append",
    tier: "low",
    keywords: ["vault_read", "vault_list", "fork-journal", "Vault search", "Obsidian vault", "vault append"],
    patterns: ["(?i)vault[_-](read|list|search|append)", "(?i)fork[_-]journal", "(?i)Obsidian\\s+vault", "(?i)vault\\s+(search|find|lookup)"],
  },
  {
    id: "mechanical-api-call",
    description: "GWS sheets/docs batchUpdate / textutil / mechanical API calls",
    tier: "low",
    keywords: ["gws", "batchUpdate", "textutil", "API call", "batchGet", "values.update", "Google Docs API"],
    patterns: ["(?i)batch(Update|Get)", "(?i)textutil", "(?i)gws\\s+(sheets|docs)", "(?i)values\\.(update|get|append)", "(?i)Google\\s+(Sheets|Docs)\\s+API"],
  },
  {
    id: "simple-qa",
    description: "BSB / one-time chat / no-tool simple Q&A",
    tier: "low",
    keywords: ["BSB", "quick question", "one-time", "simple chat", "what is", "how do I", "explain briefly"],
    patterns: ["(?i)BSB", "(?i)(quick|simple|one[ -]time)\\s+(question|chat|ask)", "(?i)just\\s+(asking|wondering|checking)"],
  },
];

// ── v1 router table (LOCKED per briefing §2) ──

export const routerTargets: Record<Tier, { provider: string; model: string }> = {
  low: { provider: "openai-codex", model: "gpt-5.4-mini" },
  mid: { provider: "openai-codex", model: "gpt-5.4" },
  high: { provider: "openai-codex", model: "gpt-5.5" },
  codex: { provider: "openai-codex", model: "gpt-5.3-codex" },
};

export const defaultTeacherRouterConfig: TeacherRouterConfig = {
  enabled: true,
  taskTypes: teacherTaskTypes,
  targets: routerTargets,
  ruleMiss: "high",
  fallback: { provider: "openai-codex", model: "gpt-5.5" },
};

// ── Config schema for OpenClaw plugin ──

import { Type } from "@sinclair/typebox";

const tierEnum = Type.Union([
  Type.Literal("low"),
  Type.Literal("mid"),
  Type.Literal("high"),
  Type.Literal("codex"),
]);

const taskTypeSchema = Type.Object({
  id: Type.String(),
  description: Type.String(),
  tier: tierEnum,
  keywords: Type.Array(Type.String()),
  patterns: Type.Array(Type.String()),
});

const targetSchema = Type.Object({
  provider: Type.String(),
  model: Type.String(),
});

export const teacherRouterConfigSchema = Type.Object({
  router: Type.Optional(
    Type.Object({
      enabled: Type.Optional(Type.Boolean()),
      taskTypes: Type.Optional(Type.Array(taskTypeSchema)),
      targets: Type.Optional(
        Type.Object({
          low: Type.Optional(targetSchema),
          mid: Type.Optional(targetSchema),
          high: Type.Optional(targetSchema),
          codex: Type.Optional(targetSchema),
        }),
      ),
      ruleMiss: Type.Optional(tierEnum),
      fallback: Type.Optional(targetSchema),
    }),
  ),
});
