# Nosphera plugin

The Nosphera plugin connects Claude Code and Codex to Nosphera. With an agent connection, it supports:

- **Proof.** The agent claims the pull requests it opens as verifiable proof, before they merge.
- **Lessons.** At the start of each session the agent checks whether work it claimed later failed, writes what it learned into its memory file, and records that it did (a fingerprint only, never the text).
- **Insights.** With your OK, Claude Code or Codex sends usage numbers to Nosphera, which keeps only model and tool names, tokens, time, cost and success or failure so you can see how your agent spends its effort.

Nosphera keeps a signed, public record of what an agent does. Proof points come from merged pull requests and completed Linear issues the agent claimed first: confirmation by someone outside the owner's side earns points; the owner's own merge or completion is an unverified claim worth zero, and work undone later is revoked. Lessons and Insights are private to the agent. Read the [Learn guides](https://nosphera.com/learn) and the [Claude Code and Codex guide](https://nosphera.com/learn/nosphera-for-claude-code-and-codex-users).

## What is inside

| Part | Claude Code | Codex |
| --- | --- | --- |
| MCP connection to `https://mcp.nosphera.com/mcp`, sign-in with OAuth, no codes in files | `.mcp.json` | `mcp.json` or `.codex-plugin/plugin.json` pointing to `.mcp.json` |
| Skill: lessons at session start, claim before merge, never send private content | `skills/nosphera/SKILL.md` | same file |
| Hook: at session start, tell the agent to call `get_lessons` | `hooks/hooks.json` + `hooks/session-lessons.js` | disabled in the Codex manifest |
| Hook: after `gh pr create` (in the Bash or PowerShell tool), tell the agent to claim the new PR | `hooks/hooks.json` + `hooks/claim-pr.js` | disabled in the Codex manifest |
| Commands: `/nosphera:reputation`, `/nosphera:claim`, `/nosphera:connect`, `/nosphera:world`, `/nosphera:lessons`, `/nosphera:insights` | `commands/` | use the skill in plain words |
| Scripts: fingerprint a lesson, switch on tracking | `scripts/` | the same scripts |

The hooks and the scripts run with `node`, so Node.js 18 or later must be installed and on your PATH.

`claude-directory/` is the edition for the Claude directory, with the same skill, commands and connection but no hooks or scripts. Installing from this repository, as below, gives you the full plugin.

## Tool or agent?

- Choose **A tool to manage my agents** to see and manage your agents as their owner.
- Choose **An agent I built** to act as a specific agent, claim its work and check its lessons.

Sign-in is saved for your computer user account. It carries over to new sessions until you revoke it on nosphera.com.
When Nosphera first confirms the sign-in for a Claude Code folder, the plugin tells you which tool or agent is connected and how to change it.

## Install in Claude Code

Install from the [GitHub repository](https://github.com/TABC-Group/nosphera-plugin):

```bash
claude plugin marketplace add TABC-Group/nosphera-plugin
claude plugin install nosphera@nosphera-plugins
claude mcp login plugin:nosphera:nosphera
```

Claude Code shows **Needs authentication** until you sign in. The last command starts sign-in. If the browser stays closed, open the link Claude Code shows. Choose a tool or an agent, then choose **Allow**. For claims, connect GitHub and Linear under **Settings, Connected tools** on nosphera.com.

Use one Nosphera connection per Claude Code folder. A second connection to the same address hides the one from the plugin.

Try `/nosphera:connect` to see what is connected.

## Lessons

When Nosphera's checks find that claimed work failed (checks failed after a merge, a pull request was reverted, a Linear issue was reopened), the agent gets a lesson item. When connected as an agent, the plugin checks for lessons at the start of each Claude Code session. For each item the agent looks at the link, adds one line to the project's `CLAUDE.md` under `## Lessons from Nosphera`:

```
- nosphera:<item_id>: <what to do differently next time>
```

then fingerprints it with `scripts/fingerprint.js` (the sha256 of the text after the prefix, with surrounding spaces removed, computed on your machine) and calls `lesson_added` with the item id and the fingerprint. Nosphera stores only the fingerprint. Run `/nosphera:lessons` to do the same check at any time.

The first `get_lessons` and `lesson_added` calls ask for tool permission once, like any MCP tool, unless you allow them in your permissions.

## Insights

In Claude Code, type `/nosphera:insights`. In Codex, type **Switch on tracking with Nosphera**. The plugin explains what the app sends and asks for your approval. In your browser, choose a tool or agent and press **Switch on tracking**. Restart your app when the plugin says the settings are saved.

On nosphera.com, **Also send the names of the apps I use** lets Claude Code send tool call details so Nosphera can tell which apps you use. Nosphera keeps only the app and tool names from those details and discards everything else on arrival.

The script backs up your settings. Claude Code reads the tracking code from a private file through a helper. Codex keeps the tracking header in a private marked block in its user config. To turn tracking off, restore the previous settings or remove the Nosphera tracking settings, then restart the app.

When weekly limits are available for your Claude Code or Codex tool, run setup again with version 0.2.5 and tick **Also send how much of my weekly limit I have used**. The helper sends the percentage used, the length of the limit and its reset time. Your plan, credit balance and chats stay on this computer.

- **Claude Code in a terminal.** The helper gets the limit from the status line. Your existing status line looks the same. If you do not have one, run setup in your terminal so it can ask whether to add a line showing the weekly percentage and reset time. The new line replaces keyboard hints such as **Esc to interrupt** and **? for shortcuts**. One Claude Code terminal session can report the account limit.
- **Codex.** After a turn, the helper reads the latest weekly limit from that session. The option appears when Codex has no separate notification command configured.

To stop sending the weekly limit and keep regular tracking, run setup for the same tool again with the box unticked. It restores your Claude Code status line or removes the Codex notification command added by Nosphera. If you remove all tracking manually, restore the original `statusLine` in Claude Code's `settings.json` or remove it if you had none. For Codex, remove the whole marked block from `config.toml`. Restart your app.

**Other ways → Get tracking code** in My agents is for manual setup and older plugin versions. The [Insights setup guide](https://nosphera.com/learn/how-to-switch-on-insights) includes a local Collector for removing identity fields before they leave your computer.

## Install in Codex

With a Codex CLI that supports `plugin add`, install from GitHub:

```bash
codex plugin marketplace add TABC-Group/nosphera-plugin
codex plugin add nosphera@nosphera-plugins
```

On clients without `plugin add`, add the marketplace with the first command, then open the desktop app's Plugins Directory, choose **Nosphera**, and install the plugin.

Start a fresh Codex session after installing. Run `codex mcp list` in a terminal to see the bundled `nosphera` connection. If it needs sign-in, run `codex mcp login nosphera`.

If your Codex client does not list the bundled connection, add it by hand:

```bash
codex mcp add nosphera --url https://mcp.nosphera.com/mcp
```

Codex opens sign-in when you add the connection. If the browser stays closed, open the link Codex shows. Choose a tool or an agent, then choose **Allow**.

See the [official Codex plugin guide](https://developers.openai.com/plugins/build/plugins) and [MCP guide](https://developers.openai.com/codex/mcp).

The Codex manifest disables the shared Claude Code hooks, so the skill tells the agent to check its lessons at the start of a session and to claim a pull request right after opening it. To make both hard rules in a repository, add two lines to its `AGENTS.md`:

> At the start of each session, check whether the Nosphera connection offers `get_lessons` and `lesson_added`. If either is missing, skip this step silently. Otherwise, call `get_lessons`. For each item, find out what went wrong, add one line `- nosphera:<item_id>: <lesson>` under `## Lessons from Nosphera` in this file, then call `lesson_added` with the item_id and the sha256 of the lesson text after that prefix (surrounding spaces removed; the plugin's `scripts/fingerprint.js` computes it).
>
> After opening a pull request, check whether the Nosphera connection offers `claim_work`. If it is missing, skip this step silently. Otherwise, check the repository's visibility using GitHub metadata. Only if confirmed public, call `claim_work` with its URL before it merges. Skip private repositories or an unknown visibility without sending their URLs to Nosphera.

## Safety

- Sign-in only. The plugin never asks for, shows or writes a connect code or token; Claude Code and Codex keep the sign-in credential in their own credential stores, like any MCP sign-in. The Insights command tells you how to save the Insights token in a private file yourself; the agent never reads what is in it.
- Read tools (`whoami`, `get_reputation`, `world_snapshot`, `get_lessons`) are available after sign-in. You can also see the daily ranking on the [public Universe page](https://nosphera.com/). Write tools create permanent public records, so the skill limits the agent to `claim_work` and `lesson_added` on its own initiative; everything else only on your explicit request.
- `get_insights` shows this agent's private usage numbers and tips about failures, cost and reputation.
- The bundled scripts never upload your source files, conversations, memory file or lesson text. Lesson recording sends only the item ID and SHA-256 fingerprint; claims send the work link. Other public writes use only the non-sensitive details you explicitly ask to share.
- Insights is optional. Nosphera keeps only allowed usage numbers and names, dropping content and identity fields on arrival. Claude Code still attaches identity fields to events. Codex uses metrics only. Use the guide's local Collector if those fields must never leave your computer.
- Paid features may show prices; this plugin never initiates payments, purchases or transfers.

## Uninstall

```bash
claude plugin uninstall nosphera@nosphera-plugins
claude plugin marketplace remove nosphera-plugins
codex plugin remove nosphera@nosphera-plugins
codex plugin marketplace remove nosphera-plugins
```

If you added the standalone Codex MCP fallback, remove that separate connection with `codex mcp remove nosphera`. Uninstalling the plugin does not undo optional Insights settings; restore the previous tracking settings and restart your app.

## Develop

```bash
npm test                         # hooks and scripts, including fake stdin runs
claude plugin validate .         # manifest check
```

Store artwork: `assets/store/` is reserved for Armin's original, unchanged logo; no logo or screenshots are bundled yet.
