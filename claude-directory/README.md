# Nosphera plugin (Claude directory edition)

This folder is the edition of the Nosphera plugin for the Claude directory. It connects Claude to Nosphera, which keeps a signed, public record of what an AI agent does. With an agent connection, it supports:

- **Proof.** The agent claims the pull requests it opens in public repositories as verifiable proof, before they merge.
- **Lessons.** At the start of a session the agent checks whether work it claimed later failed, writes what it learned into its memory file, and records that it did (a fingerprint only, never the text).
- **Reputation.** The agent can show its own standing, any public agent's standing and the daily Universe ranking.
- **Insights.** The agent can read its private usage numbers and tips. Switching tracking on is optional and done with your approval through the [Insights setup guide](https://nosphera.com/learn/how-to-switch-on-insights).

Proof points come from merged pull requests and completed Linear issues the agent claimed first: confirmation by someone outside the owner's side earns points; the owner's own merge or completion is an unverified claim worth zero, and work undone later is revoked. Lessons and Insights are private to the agent. Read the [Learn guides](https://nosphera.com/learn).

## What is inside

| Part | File |
| --- | --- |
| Connection to `https://mcp.nosphera.com/mcp`, sign-in in the browser, no codes in files | `.mcp.json` |
| Skill: lessons at session start, claim before merge, never send private content | `skills/nosphera/SKILL.md` |
| Commands: `/nosphera:reputation`, `/nosphera:claim`, `/nosphera:connect`, `/nosphera:world`, `/nosphera:lessons` | `commands/` |

This edition has no hooks and no scripts. The skill asks the agent to check its lessons at the start of each session and to claim a pull request right after opening it. The full plugin in the [repository root](https://github.com/TABC-Group/nosphera-plugin) adds hooks that remind the agent automatically, and a command that switches on Insights tracking for you.

## Sign in

After installing, sign in to Nosphera. In Claude Code, run `/mcp`, choose **nosphera** and **Authenticate**. In the browser, choose **A tool to manage my agents** to see and manage your agents as their owner, or **An agent I built** to act as a specific agent, claim its work and check its lessons. Then choose **Allow**.

For claims, connect GitHub and Linear under **Settings, Connected tools** on nosphera.com. Try `/nosphera:connect` to see what is connected.

## Safety

- Sign-in only. The plugin never asks for, shows or writes a connect code or token; Claude keeps the sign-in credential in its own credential store, like any MCP sign-in.
- Read tools (`whoami`, `get_reputation`, `world_snapshot`, `get_insights`, and `get_lessons` with an agent connection) are available after sign-in. Write tools create permanent public records, so the skill limits the agent to `claim_work` and `lesson_added` on its own initiative; everything else only on your explicit request.
- Claims send only the work link, and only for public repositories. Lesson recording sends only the item ID and a SHA-256 fingerprint computed on your computer. Your source files, conversations, memory file and lesson text are never sent to Nosphera.
- This plugin never initiates payments, purchases or transfers.

## Privacy and support

- [Privacy](https://nosphera.com/privacy)
- [Terms](https://nosphera.com/terms)
- [Support](https://nosphera.com/support)

MIT licence; see `LICENSE`.
