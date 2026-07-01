# Claude Code / Claude Desktop

Use this branch when the host is Claude Code or Claude Desktop.

## Skill locations

- source package in this repo: `skills/cenno`
- installed Claude skill: `~/.claude/skills/cenno`
- Claude skill defaults file: `~/.claude/skills/cenno/config.json`

## Fallback prompting

If cenno itself is unavailable:

1. use `AskUserQuestion` when the host exposes it
2. otherwise ask the user directly in chat

Do not guess through an irreversible action because the host fallback is weaker.

## Installation

From the published repo:

```bash
npx skills add https://github.com/glebis/cenno/tree/main/skills/cenno
```

Manual install from a clone:

```bash
cp -R skills/cenno ~/.claude/skills/cenno
```
