#!/usr/bin/env bash
set -euo pipefail

AGENT_ID="main"
PRIMARY_MODEL="openai-codex/gpt-5.5"
EXPECTED_LOW_MODEL="gpt-5.4-mini"
PLUGIN_ID="teacher-router"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_DIR="$SCRIPT_DIR/plugin"
QUIET=0
DETACHED=0
RESULT_FILE="/tmp/teacher-router-install-result.txt"

usage() {
  cat <<EOF
Usage: $0 [--agent <id>] [--primary-model <provider/model>] [--quiet] [--detached]

Installs, activates, restarts Gateway, and tests teacher-router.
Success prints: plugin active

Use --detached when running from inside an OpenClaw agent/tool session. It will
survive gateway restart and write result to: $RESULT_FILE
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --agent) AGENT_ID="${2:?missing agent id}"; shift 2 ;;
    --primary-model) PRIMARY_MODEL="${2:?missing primary model}"; shift 2 ;;
    --quiet) QUIET=1; shift ;;
    --detached) DETACHED=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown arg: $1" >&2; usage >&2; exit 2 ;;
  esac
done

log() { if [[ "$QUIET" != "1" ]]; then echo "[teacher-router-install] $*" >&2; fi; }
fail() { echo "plugin inactive: $*" | tee "$RESULT_FILE" >&2; exit 1; }
need_cmd() { command -v "$1" >/dev/null 2>&1 || fail "missing command: $1"; }

verify_active() {
  local log_file="/tmp/openclaw/openclaw-$(date +%F).log"
  local router_log="$HOME/.openclaw/agents/yuna-agent/router-logs/$(date +%F).json"
  local start_bytes=0
  [[ -f "$log_file" ]] && start_bytes=$(wc -c < "$log_file" | tr -d ' ')
  rm -f "$router_log" 2>/dev/null || true

  local inspect
  inspect="$(openclaw plugins inspect "$PLUGIN_ID" 2>&1 || true)"
  echo "$inspect" | grep -q "Status: loaded" || fail "plugin not loaded"

  local tmp_json tmp_err
  tmp_json="$(mktemp -t teacher-router-test.XXXXXX.json)"
  tmp_err="$(mktemp -t teacher-router-test.XXXXXX.err)"
  if ! openclaw agent --agent "$AGENT_ID" --message 'vault_read: read class notes and reply only OK' --json --timeout 240 >"$tmp_json" 2>"$tmp_err"; then
    cat "$tmp_err" >&2 || true
    fail "agent test failed"
  fi

  local winner_model winner_provider
  winner_model="$(node -e 'const fs=require("fs"); const j=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); const meta=j.result?.meta || {}; const am=meta.agentMeta || {}; const tr=meta.executionTrace || {}; console.log(am.model || tr.winnerModel || "")' "$tmp_json")"
  winner_provider="$(node -e 'const fs=require("fs"); const j=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); const meta=j.result?.meta || {}; const am=meta.agentMeta || {}; const tr=meta.executionTrace || {}; console.log(am.provider || tr.winnerProvider || "")' "$tmp_json")"

  [[ "$winner_provider" == "openai-codex" ]] || fail "unexpected provider: $winner_provider"
  [[ "$winner_model" == "$EXPECTED_LOW_MODEL" ]] || fail "hook did not route LOW to $EXPECTED_LOW_MODEL; got $winner_model"

  local new_log=""
  [[ -f "$log_file" ]] && new_log="$(tail -c +$((start_bytes+1)) "$log_file" 2>/dev/null || true)"
  echo "$new_log" | grep -q '\[teacher-router\] ROUTE hook=before_model_resolve' || fail "missing before_model_resolve ROUTE log"
  echo "$new_log" | grep -q '\[hooks\] model overridden to gpt-5.4-mini' || fail "missing model overridden log"
  [[ -f "$router_log" ]] || fail "router JSONL log not created"
  grep -q '"selectedModel":"gpt-5.4-mini"' "$router_log" || fail "router JSONL missing selectedModel proof"

  rm -f "$tmp_json" "$tmp_err" 2>/dev/null || true
  echo "plugin active" | tee "$RESULT_FILE"
}

if [[ "${TEACHER_ROUTER_VERIFY_ONLY:-0}" == "1" ]]; then
  sleep 8
  verify_active
  exit 0
fi

need_cmd openclaw
need_cmd node
[[ -d "$PLUGIN_DIR" ]] || fail "plugin dir not found: $PLUGIN_DIR"
[[ -f "$PLUGIN_DIR/openclaw.plugin.json" ]] || fail "missing openclaw.plugin.json"
[[ -f "$PLUGIN_DIR/dist/index.js" ]] || fail "missing built dist/index.js"

node - <<NODE || fail "manifest missing activation.onCapabilities=['hook']"
const fs=require('fs');
const m=JSON.parse(fs.readFileSync('$PLUGIN_DIR/openclaw.plugin.json','utf8'));
if (!Array.isArray(m.activation?.onCapabilities) || !m.activation.onCapabilities.includes('hook')) process.exit(1);
NODE

rm -f "$RESULT_FILE" 2>/dev/null || true
log "setting global primary model: $PRIMARY_MODEL"
openclaw config set agents.defaults.model.primary "$PRIMARY_MODEL" >/dev/null
log "installing plugin with --force"
openclaw plugins install "$PLUGIN_DIR" --force >/dev/null

if [[ "$DETACHED" == "1" ]]; then
  log "starting detached post-restart verifier"
  (TEACHER_ROUTER_VERIFY_ONLY=1 "$0" --agent "$AGENT_ID" --primary-model "$PRIMARY_MODEL" --quiet > /tmp/teacher-router-install-detached.log 2>&1 &)
  log "restarting gateway"
  openclaw gateway restart >/dev/null || true
  echo "verification running; check $RESULT_FILE for final result"
  exit 0
fi

log "restarting gateway"
openclaw gateway restart >/dev/null
sleep 8
verify_active
