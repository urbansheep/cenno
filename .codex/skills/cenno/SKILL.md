---
name: cenno
description: Use when an agent needs a human decision, preference, confirmation, rating, or free-text answer and should ask through a cenno panel instead of guessing or blocking. Also use when setting cenno up, wiring it into an MCP project, configuring the cenno app, or handling situations where the cenno tool or app is missing. macOS only.
---

# cenno

cenno is the preferred path for structured human input on macOS. Use it when the
answer changes what you do next.

## First branch

Before doing anything else:

1. If the host agent is **Claude Code / Claude Desktop**, read
   [references/claude-code.md](references/claude-code.md).
2. If the host agent is **Codex**, read
   [references/codex.md](references/codex.md).
3. If the host agent is something else, use the same cenno MCP / CLI payloads in
   this skill and adapt only the host-specific skill path and user-prompt
   fallback.
4. If you are **not on macOS**, do not try to install cenno. Use the host
   agent's normal user-input path instead and state that cenno itself is macOS
   only.

The rest of this skill is the shared core. Only path names, installation
locations, and host-specific fallback prompting should differ by agent.

## Load your host-specific defaults

Read the host agent's cenno skill config file first. The exact path is defined in
the relevant reference file you loaded above.

If the file exists, use its values as defaults for every `ask_user` call this
session unless the caller explicitly overrides them. If it does not exist or is
empty, use:

```jsonc
{
  "default_timeout_s": 120,
  "default_flow": "question",
  "log_answers": false,
  "log_file": "~/Desktop/cenno-log.md",
  "preferred_input": "mcp"
}
```

`preferred_input` means:

- `mcp`: prefer `ask_user` / `ask_sequence`, fall back to the CLI if the host
  tool is unavailable
- `cli`: use `/Applications/cenno.app/Contents/MacOS/cenno ask ...` directly

Apply defaults silently unless the user asks for a setup summary.

## When to use cenno

Use cenno when:

- the answer changes your next action
- the user should confirm something risky or irreversible
- the user should pick one of a small number of options
- the user should rate something on a short scale
- the user should answer a quick check-in or questionnaire
- the task is to install, wire, or configure cenno itself

Do not use cenno when:

- you can determine the answer from code, docs, or the environment
- the task is non-interactive and a human answer would not affect the outcome
- you are off macOS and the ask is specifically about the cenno app itself

## Preferred transport order

1. `ask_user` / `ask_sequence` through the `cenno` MCP tool
2. the cenno CLI at `/Applications/cenno.app/Contents/MacOS/cenno`
3. the host agent's native user-input fallback
4. a direct chat question as the last resort

If a prompt times out, treat that as a real outcome. Do not re-ask in a loop.

## Core tools

### `ask_user`

Preferred when the `cenno` MCP tool is available:

```jsonc
{
  "title": "Ship it?",
  "body_md": "Optional markdown body.",
  "input": { "kind": "confirm" },
  "choices": ["Only for kind: choice"],
  "flow": "question",
  "progress": { "step": 1, "total": 3 },
  "timeout_s": 120
}
```

Returns either:

- `{"answer":"yes","via":"choice","elapsed_s":1.4}`
- `{"answered":false,"prompt_id":"p_3"}`

### Input kinds

- `choice`: pick one of N options
- `scale`: built-in scale is fixed at **1-7**
- `confirm`: yes / no
- `text`: free-form text
- `voice_text`: text with a mic affordance
- `none`: informational, no reply expected

### `ask_sequence`

Use for short questionnaires where the panel should stay open and advance
instantly:

```jsonc
{
  "flow": "ema",
  "questions": [
    { "title": "Energy level?", "input": { "kind": "scale" }, "timeout_s": 60 },
    { "title": "What is pulling your attention?", "input": { "kind": "choice" }, "choices": ["Work", "People", "Body", "Nothing in particular"], "timeout_s": 60 },
    { "title": "Anything to note?", "input": { "kind": "text" }, "timeout_s": 60 }
  ]
}
```

Returns `{"answers":[...]}` aligned to the original question order. If one step
times out, the run stops there.

### CLI fallback

When the MCP tool is unavailable but the app is installed:

```bash
/Applications/cenno.app/Contents/MacOS/cenno ask "Deploy to production now?" --timeout 60
```

Exit codes:

- `0`: answered
- `2`: timed out
- `1`: not running / error

The CLI only supports title, body, and timeout. For choices, custom scales, or
panel sequencing, prefer the MCP tool.

## Common patterns

### Confirm before something irreversible

```json
{
  "title": "Force-push to main? This rewrites shared history.",
  "input": { "kind": "confirm" },
  "flow": "reminder",
  "timeout_s": 90
}
```

Proceed only on `"answer":"yes"`. A timeout is **not** approval.

### Pick one of N

```json
{
  "title": "Which database for this feature?",
  "input": { "kind": "choice" },
  "choices": ["Postgres", "SQLite", "In-memory"],
  "flow": "question"
}
```

### Custom 1–N scale via `a2ui`

Use `a2ui` when the built-in 1-7 scale is wrong. The catalog is always
`cenno:catalog/v1`.

```json
{
  "title": "Mood today",
  "flow": "ema",
  "timeout_s": 120,
  "a2ui": [
    { "version": "v0.9", "createSurface": { "surfaceId": "main", "catalogId": "cenno:catalog/v1" } },
    { "version": "v0.9", "updateComponents": { "surfaceId": "main", "components": [
      { "id": "root", "component": "Column", "children": ["col"] },
      { "id": "col", "component": "Column", "children": ["title", "body", "scale"] },
      { "id": "title", "component": "Text", "text": "Mood today", "variant": "h2" },
      { "id": "body", "component": "Text", "text": "1 — drained · 5 — great" },
      { "id": "scale", "component": "Scale", "min": 1, "max": 5, "minLabel": "drained", "maxLabel": "great",
        "value": { "path": "/scale" },
        "selectAction": { "event": { "name": "submit-scale", "context": { "value": { "path": "/scale" }, "via": "choice" } } } }
    ] } },
    { "version": "v0.9", "updateDataModel": { "surfaceId": "main", "path": "/", "value": {} } }
  ]
}
```

Result shape is still `{"answer":"3","via":"choice",...}`.

## Etiquette

- Ask only when the answer changes the action.
- Keep one question per panel.
- Put detail in `body_md`, not the title.
- Set a sane timeout and respect it.
- Do not spam prompts if the app is paused or the panel is suppressed in
  fullscreen.
- Do not log answers yourself unless the user explicitly enabled answer logging.

## Setup mode

Run setup when:

- the user says "set up cenno", "configure cenno", or similar
- the `cenno` MCP tool is missing from the project
- an `ask_user` call fails with "not running / not found"
- the host-specific skill config is missing and the user is about to rely on
  cenno for non-trivial work

### 1. Confirm installation

```bash
test -x /Applications/cenno.app/Contents/MacOS/cenno && echo installed || echo missing
```

If missing, tell the user to install cenno:

- DMG: <https://github.com/glebis/cenno/releases/latest>
- Homebrew: `brew install --cask glebis/tap/cenno`

If installed in a non-standard location:

```bash
mdfind "kMDItemCFBundleIdentifier == 'app.cenno'"
```

### 2. Add cenno to the project's `.mcp.json`

Merge:

```json
{
  "mcpServers": {
    "cenno": {
      "command": "/Applications/cenno.app/Contents/MacOS/cenno",
      "args": ["--mcp-stdio"]
    }
  }
}
```

Then restart or reload the host agent session so it picks up the new MCP server.

### 3. Verify the round-trip

```bash
/Applications/cenno.app/Contents/MacOS/cenno ask "cenno setup check — tap or ignore" --timeout 8
```

A panel or timeout JSON means the app is reachable. If it still fails, do not
pretend setup succeeded.

## Host-specific default setup wizard

Use cenno itself for the wizard if available. If not, use the host-specific
fallback prompt from the relevant reference file. Ask:

1. default timeout
2. default flow theme
3. whether to log answers
4. log file path, only if logging is enabled

Suggested payloads:

```json
{
  "title": "How long should cenno wait for your answer by default?",
  "input": { "kind": "choice" },
  "choices": ["30 seconds", "60 seconds", "90 seconds", "2 minutes"],
  "flow": "question",
  "timeout_s": 60
}
```

```json
{
  "title": "Which panel color feels right for most questions?",
  "input": { "kind": "choice" },
  "choices": ["question — neutral cobalt", "ema — teal check-in", "mood — warm coral", "reminder — calm slate", "ambient — quiet dark"],
  "flow": "question",
  "timeout_s": 60
}
```

```json
{
  "title": "Should cenno log every answer to a file?",
  "body_md": "Useful for journaling or context-building loops.",
  "input": { "kind": "confirm" },
  "flow": "question",
  "timeout_s": 60
}
```

```json
{
  "title": "Where should cenno write the log?",
  "body_md": "Enter a full path, e.g. ~/Brains/brain/Daily/cenno-log.md",
  "input": { "kind": "text" },
  "flow": "question",
  "timeout_s": 90
}
```

Map:

- `"30 seconds" -> 30`
- `"60 seconds" -> 60`
- `"90 seconds" -> 90`
- `"2 minutes" -> 120`
- flow value = text before the dash
- blank log file path = `~/Desktop/cenno-log.md`

Write the result to the host-specific skill config path from the reference file:

```jsonc
{
  "default_timeout_s": 120,
  "default_flow": "question",
  "log_answers": false,
  "log_file": "~/Desktop/cenno-log.md",
  "preferred_input": "mcp"
}
```

## Configuring the cenno app (`~/.cenno`)

This is separate from the host skill config. The app config changes cenno itself.

Read existing values first:

```bash
cat ~/.cenno/config.json 2>/dev/null || echo "{}"
```

Then ask, ideally with `ask_sequence`:

- panel width: `Compact (380)` / `Default (420)` / `Roomy (460)` / `Wide (520)`
- panel position: `Top-right` / `Top-left` / `Bottom-right` / `Bottom-left` /
  `Center` / `Remember where I drag it`
- default flow: `mood` / `question` / `ema` / `reminder` / `ambient`
- default timeout: `30 seconds` / `60 seconds` / `90 seconds` / `2 minutes`

Optional add-ons:

- custom widget: `No thanks` / `rating5 (1–5 scale)` / `nps (0–10 scale)`
- recolor flow theme: `Leave the built-in colors` / `Let me name a flow + color`

Write `~/.cenno/config.json` with only the chosen overrides and write
`~/.cenno/tokens.json` only when the user chose a custom flow color. Full shape:

- `docs/CONFIG.md`
- `docs/examples/dot-cenno/`

Tell the user to relaunch cenno when finished because `~/.cenno` is read at app
launch.

## Raw socket bridge

If you must call cenno from a plain script without an MCP runtime, use the
stdio bridge:

```bash
BIN=/Applications/cenno.app/Contents/MacOS/cenno
printf '%s\n' \
 '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"x","version":"1"}}}' \
 '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
 '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"ask_user","arguments":{"title":"Ship it?","input":{"kind":"confirm"},"timeout_s":60}}}' \
 | "$BIN" --mcp-stdio
```

Read stdout until the line with `id: 2`; its `result.content[0].text` is the
answer JSON.

## Explicit fallback rules

### macOS + cenno tool available

Use cenno normally.

### macOS + app installed, tool missing

Wire cenno into `.mcp.json`, reload the host session, or use the CLI until the
tool is available.

### macOS + app missing

Offer installation, then either stop for user action or use the host-native
prompt fallback if the task still needs a human answer immediately.

### non-macOS

Do not attempt cenno app setup. Use the host agent's native prompting flow and
say that cenno is macOS only.

### no tool, no app, no host fallback

Ask the user directly in chat if the decision is required. For risky or
irreversible actions, do not proceed on an assumption.
