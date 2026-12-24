<div align="center">

# Exxyll

**A Discord bot with 68 commands for moderation, levelling, search, and everyday server chores.**  
Written in TypeScript on discord.js v14. Bun is the package manager, the runtime, and the test runner.

<p>
  <a href="https://github.com/azukashi/exxyll/actions/workflows/lint.yml"><img alt="Lint" src="https://github.com/azukashi/exxyll/actions/workflows/lint.yml/badge.svg"></a>
  <a href="https://github.com/azukashi/exxyll/actions/workflows/test.yml"><img alt="Test" src="https://github.com/azukashi/exxyll/actions/workflows/test.yml/badge.svg"></a>
  <img alt="Bun 1.5+" src="https://img.shields.io/badge/Bun-1.5%2B-000000">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-green"></a>
</p>

<p>
  <a href="#features">Features</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#self-hosting">Self-hosting</a> ·
  <a href="#development">Development</a>
</p>

</div>

---

> [!NOTE]
> Exxyll is a personal project by Azukashiic. There is no hosted public instance to invite; you run your own copy with your own bot token.

## Features

- **Moderation that reports honestly:** Ban, kick, unban, clear, lockdown, and slowmode check role hierarchy first and only claim success after Discord confirms the action.
- **Levelling with rank cards:** Members earn XP on a 60-second cooldown, `/rank` renders a canvacord rank card, and `/leaderboard` reads the same MongoDB records.
- **Reminders that outlive the process:** `/remind` stores the reminder in MongoDB and restores pending timers on startup, so a restart does not silently drop them.
- **Per-guild setup:** Custom prefix, welcome channel, and welcome message are stored per guild with atomic upserts. No two settings race each other.
- **Search without leaving Discord:** Anime and manga lookup, GitHub profiles, npm packages, Wikipedia, Urban Dictionary, weather, maps, COVID statistics, and YouTube search.
- **Owner tools stay owner-only:** Eval, terminal, and restart check the configured owner ID before anything executes, and the help menu hides them from everyone else.

## Commands

| Category               | What is in it                                                                                                             |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| **Moderation**         | `ban`, `kick`, `unban`, `clear`, `lockdown`, `slowmode`                                                                   |
| **Levelling**          | `rank`, `leaderboard`                                                                                                     |
| **Config & Welcoming** | `set-prefix`, `reset-prefix`, `set-welcome`, `check-welcome`, `remove-welcome`                                            |
| **Guild & Info**       | `serverinfo`, `channelinfo`, `roleinfo`, `emojilist`, `nuke`, `help`, `ping`, `uptime`, `stats`, `invite`, `contributors` |
| **Search**             | `anime`, `manga`, `github`, `npm`, `wikipedia`, `urban`, `weather`, `maps`, `covid`, `youtube-search`                     |
| **Fun & Games**        | `8ball`, `hug`, `kiss`, `pat`, `memes`, `drake`, `tweet`, `snake`, `fishing-together`, `youtube-together`                 |
| **Utility**            | `remind`, `say`, `emojify`, `translate`, `sourcebin`                                                                      |
| **User**               | `avatar`, `banner`, `userinfo`, `checkperms`, plus Avatar and Echo context menu commands                                  |

Run `/help` in a server for the full list with descriptions. Most commands also work with your guild prefix, for example `!ban @user reason`.

## Self-hosting

### Requirements

- [Bun](https://bun.sh) 1.5 or newer
- A Discord application with a bot token and the **Message Content** privileged intent enabled
- A MongoDB database the bot can reach

### Setup

```bash
git clone https://github.com/azukashi/exxyll.git
cd exxyll
bun install
cp .env.example .env
```

Fill in `.env`:

| Variable                  | Purpose                                                                    |
| :------------------------ | :------------------------------------------------------------------------- |
| `TOKEN`                   | Discord bot token                                                          |
| `MONGO`                   | MongoDB connection string                                                  |
| `OWNERID`                 | Your Discord user ID. Owner commands check against this, keep it accurate. |
| `PREFIX`                  | Default command prefix for guilds that have not set their own              |
| `SUGGEST_WEBHOOK_URL`     | Optional. Webhook that receives `suggest` submissions.                     |
| `RESTART_LOG_CHANNEL_ID`  | Optional. Channel that receives restart notices.                           |
| `LOG_CHANNEL_ID`          | Optional. Channel that receives guild-leave log embeds.                    |
| `QOTD_CHANNEL_ID`         | Optional. Channel where questions of the day are posted.                   |
| `GENERAL_CHANNEL_ID`      | Optional. Channel QOTD announcements and answers are relayed through.      |
| `QOTD_ANSWER_CHANNEL_ID`  | Optional. Channel that collects QOTD answers.                              |
| `QOTD_ROLE_ID`            | Optional. Role mentioned in QOTD announcements.                            |
| `CONTENT_CHANNEL_ID`      | Optional. Channel whose messages get flag reactions.                       |
| `LIVE_CHANNEL_ID`         | Optional. Channel whose messages get flag reactions.                       |
| `INTRODUCTION_CHANNEL_ID` | Optional. Channel whose bot messages get a sparkle reaction.               |
| `JOIN_CHANNEL_ID`         | Optional. Channel whose bot messages get a sparkle reaction.               |
| `LEAVE_CHANNEL_ID`        | Optional. Channel whose bot messages get a pleading-face reaction.         |

The optional channel and role IDs fall back to the maintainer's server values when left empty; set them to your own server's IDs, or leave them empty to keep the defaults.

Then start the bot:

```bash
bun start
```

Slash commands register themselves on startup. For a process manager, `bun run prod:start` runs the included PM2 configuration, and `bun run shard` starts the sharding manager for larger deployments.

> [!WARNING]
> The owner commands include eval and a terminal. Anyone who can run them controls the host process. Set `OWNERID` to your own account and treat the token like a password.

## Development

```bash
bun run dev         # watch mode, restarts on change
bun run typecheck   # strict TypeScript check
bun test            # 82 unit tests with bun:test
bun run lint        # Prettier check
bun run format      # Prettier write
```

### Project structure

| Path             | Responsibility                                                                                          |
| :--------------- | :------------------------------------------------------------------------------------------------------ |
| `src/commands/`  | One file per command, grouped by category. Each command serves prefix and slash from the same code.     |
| `src/handler.ts` | Loads commands, parses prefix messages, routes interactions, checks permissions before execution.       |
| `src/libs/`      | Shared logic commands reuse: context resolution, embed colors, HTTP, permissions, levelling, reminders. |
| `src/models/`    | Mongoose models for guild prefix, welcome channel, reminders, and levels.                               |
| `src/events/`    | Welcome messages, reactions, QOTD watcher, ready presence, guild-leave cleanup.                         |
| `test/`          | Unit tests for permissions, dispatch, registry integrity, reminders, models, and events.                |

## License

Released under the [MIT License](LICENSE). Copyright © 2023-2026 **Azukashiic**.
