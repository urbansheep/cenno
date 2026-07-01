# Agent skill for cenno

A drop-in skill that teaches AI agents how to use cenno: the `ask_user` tool, input kinds, flows, multi-step questionnaires, custom 1–N scales via `a2ui`, a raw-socket fallback, etiquette, and a **setup mode** that installs cenno and wires it into a project's `.mcp.json`. The canonical source package is `skills/cenno`; host-specific installation differs only by where the skill is copied.

## Install

**Claude Code / Claude Desktop via [`npx skills`](https://github.com/vercel-labs/skills):**

```bash
npx skills add https://github.com/glebis/cenno/tree/main/skills/cenno
```

**Codex from a clone of this repo:**

```bash
node scripts/sync-codex-skill.mjs --repo-local
node scripts/sync-codex-skill.mjs --global
```

**Via prompt** — ask your agent:

> Install the cenno agent skill from https://github.com/glebis/cenno/tree/main/skills/cenno — use the right skill directory for my host agent.

**Manually** (from a clone):

```bash
cp -R skills/cenno ~/.claude/skills/cenno
cp -R skills/cenno ~/.codex/skills/cenno
```

It activates automatically when an agent's task matches the skill — asking the user a question, running a check-in, or setting cenno up.
