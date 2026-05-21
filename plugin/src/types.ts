export const TIERS = ["low", "mid", "high", "codex"] as const;
export type Tier = typeof TIERS[number];

export type TeacherTaskType = {
  id: string;
  description: string;
  tier: Tier;
  keywords: string[];
  patterns: string[];
};

export type TeacherRouterConfig = {
  enabled: boolean;
  taskTypes: TeacherTaskType[];
  targets: Record<Tier, { provider: string; model: string }>;
  ruleMiss: Tier;
  fallback: { provider: string; model: string };
};

export type RouterLogEntry = {
  timestamp: string;
  promptHash: string;
  promptExcerpt: string;
  matchedTaskType: string | null;
  matchReason: string;
  ruleConfidence: "low" | "mid" | "high";
  selectedTier: Tier | "fallback" | "codex";
  selectedProvider: string;
  selectedModel: string;
  configShape: string;
  fallbackTriggered: boolean;
  retryReason: string | null;
  effectiveModelProof: string;
};

export type RouteDecision = {
  matched: boolean;
  taskTypeId: string | null;
  tier: Tier | "fallback";
  provider: string;
  model: string;
  reason: string;
  confidence: "low" | "mid" | "high";
};
