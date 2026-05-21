# Teacher Multi Router

One-click OpenClaw hook plugin for routing teacher/education tasks across multiple `openai-codex` models.

It installs the `teacher-router` plugin, activates hook startup, restarts OpenClaw Gateway, runs a real routing test, and prints:

```text
plugin active
```

## Quick install

```bash
git clone https://github.com/sense33ai888/teacher-multi-router.git
cd teacher-multi-router
./install-teacher-router.sh
```

Success output:

```text
plugin active
```

## If another OpenClaw agent installs it

Gateway restart can interrupt the current agent/tool call. Use detached mode:

```bash
git clone https://github.com/sense33ai888/teacher-multi-router.git
cd teacher-multi-router
./install-teacher-router.sh --detached
sleep 90
cat /tmp/teacher-router-install-result.txt
```

Success output:

```text
plugin active
```

## Options

```bash
./install-teacher-router.sh --agent main
./install-teacher-router.sh --primary-model openai-codex/gpt-5.5
./install-teacher-router.sh --quiet
```

## Routes

| Case | Trigger example | Target |
|---|---|---|
| LOW | `vault_read` | `openai-codex/gpt-5.4-mini` |
| MID | homework / worksheet generation | `openai-codex/gpt-5.4` |
| HIGH | rubric / R1-R6 / marking judgement | `openai-codex/gpt-5.5` |
| CODEX | refactor / TypeScript / code | `openai-codex/gpt-5.3-codex` |
| ruleMiss | no match | `openai-codex/gpt-5.5` |

## What the installer verifies

- Plugin manifest contains:
  ```json
  "activation": { "onCapabilities": ["hook"] }
  ```
- Plugin status is `loaded`
- Real OpenClaw agent run triggers `before_model_resolve`
- Gateway logs contain `[hooks] model overridden to gpt-5.4-mini`
- Real winner model is `gpt-5.4-mini`
- Router JSONL proof is written

## Why this exists

OpenClaw can show a plugin as `loaded` even when hook runtime startup is not activated. This installer avoids that trap by testing the actual model routing result, not just plugin status.
