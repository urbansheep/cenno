# Codex

Use this branch when the host is Codex.

## Skill locations

- source package in this repo: `skills/cenno`
- repo-local generated Codex skill: `.codex/skills/cenno`
- global Codex install target: `~/.codex/skills/cenno`
- Codex skill defaults file: `~/.codex/skills/cenno/config.json`

The repo-local generated copy is a discoverable Codex skill artifact. The home
directory config file remains the user-specific default store.

## Fallback prompting

If cenno itself is unavailable:

1. ask the user directly in chat
2. if the Codex host exposes a native prompt collection tool, use it only when
   that is clearly available and safer than a free-form chat question

For risky or irreversible actions, a missing cenno path is a reason to pause and
ask explicitly, not to assume.

## Installation and refresh

Refresh the repo-local generated skill:

```bash
node scripts/sync-codex-skill.mjs --repo-local
```

Install or refresh the global Codex skill:

```bash
node scripts/sync-codex-skill.mjs --global
```

Manual install from a clone:

```bash
cp -R skills/cenno ~/.codex/skills/cenno
```
