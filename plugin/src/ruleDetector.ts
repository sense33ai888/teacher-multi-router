import { createHash } from "node:crypto";
import type { TeacherTaskType, RouteDecision, Tier } from "./types.js";
import { teacherTaskTypes, routerTargets } from "./config.js";

const RULE_STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how", "i", "if", "in", "into",
  "is", "it", "of", "on", "or", "that", "the", "this", "to", "with", "you", "your",
]);

function tokenize(text: string): Set<string> {
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}_-]*/gu) ?? [];
  const deduped = new Set<string>();
  for (const t of tokens) {
    if (t.length >= 2 && !RULE_STOP_WORDS.has(t)) deduped.add(t);
  }
  return deduped;
}

function compilePatterns(taskType: TeacherTaskType): RegExp[] {
  const compiled: RegExp[] = [];
  for (const p of taskType.patterns) {
    try { compiled.push(new RegExp(p, "iu")); } catch { /* skip invalid */ }
  }
  return compiled;
}

export function hashPrompt(prompt: string): string {
  return createHash("sha256").update(prompt).digest("hex").slice(0, 16);
}

export function safeExcerpt(prompt: string, maxLen: number = 80): string {
  const cleaned = prompt.replace(/\n/g, " ").trim();
  return cleaned.length <= maxLen ? cleaned : cleaned.slice(0, maxLen) + "...";
}

export function detectTaskType(
  prompt: string,
  taskTypes: TeacherTaskType[] = teacherTaskTypes,
): RouteDecision {
  const normalizedPrompt = prompt.toLowerCase();
  const promptTokens = tokenize(prompt);

  const ranked: Array<{
    taskTypeId: string;
    tier: Tier;
    score: number;
    patternMatches: number;
    keywordMatches: number;
    matches: string[];
  }> = [];

  for (const taskType of taskTypes) {
    let score = 0;
    let patternMatches = 0;
    let keywordMatches = 0;
    const matches: string[] = [];

    // Regex patterns (higher weight)
    for (const pattern of compilePatterns(taskType)) {
      if (pattern.test(prompt)) {
        score += 14;
        patternMatches += 1;
        matches.push(`pattern:${pattern.source}`);
      }
    }

    // Keywords
    for (const kw of taskType.keywords) {
      const nk = kw.toLowerCase().trim();
      if (!nk) continue;
      if (/[\u4e00-\u9fff]/u.test(nk)) {
        // Chinese: substring match
        if (normalizedPrompt.includes(nk)) {
          keywordMatches += 1;
          score += nk.includes(" ") ? 5 : 3;
          matches.push(`keyword:${nk}`);
        }
      } else if (nk.includes(" ")) {
        // Multi-word phrase
        if (normalizedPrompt.includes(nk)) {
          keywordMatches += 1;
          score += 5;
          matches.push(`keyword:${nk}`);
        }
      } else {
        // Single token
        if (promptTokens.has(nk)) {
          keywordMatches += 1;
          score += 3;
          matches.push(`keyword:${nk}`);
        }
      }
    }

    if (patternMatches === 0 && keywordMatches === 0) continue;

    ranked.push({ taskTypeId: taskType.id, tier: taskType.tier, score, patternMatches, keywordMatches, matches });
  }

  ranked.sort((a, b) => b.score - a.score || b.patternMatches - a.patternMatches || b.keywordMatches - a.keywordMatches);

  const best = ranked[0];
  if (!best) {
    // ruleMiss
    return {
      matched: false,
      taskTypeId: null,
      tier: "high" as Tier,
      provider: routerTargets.high.provider,
      model: routerTargets.high.model,
      reason: "ruleMiss: no taskType matched",
      confidence: "low",
    };
  }

  const target = routerTargets[best.tier];
  return {
    matched: true,
    taskTypeId: best.taskTypeId,
    tier: best.tier,
    provider: target.provider,
    model: target.model,
    reason: best.matches.slice(0, 4).join(", "),
    confidence: best.patternMatches > 0 ? "high" : best.keywordMatches >= 2 ? "mid" : "low",
  };
}
