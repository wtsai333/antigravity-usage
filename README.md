# Antigravity AI 用量監控 (Antigravity Usage Plugin)

An Antigravity MCP App plugin that adds an **AI 用量** full-page dashboard to the left sidebar, displaying real-time model quota remaining percentages and reset countdowns.

## Features

- **Left-sidebar Global view**: Quick access from the Antigravity App sidebar.
- **Auto-refresh**: Configurable `3s / 5s / 10s / 30s / 60s` interval (defaults to `3s`, silent background refresh).
- **Persistent preferences**: Remembers your auto-refresh toggle and interval across sessions.
- **Follows system/host theme & locale**: Supports Light/Dark mode and Traditional Chinese, Simplified Chinese, Japanese, Korean, and English.
- **Zero `npm install` needed**: Both UI (`dist/app.html`) and MCP server (`dist/server.mjs`) are pre-bundled.

## Prerequisites

1. **Node.js** (v18+)
2. **Antigravity CLI (`agy`)** installed and signed in:
   - Windows (PowerShell):
     ```powershell
     irm https://antigravity.google/cli/install.ps1 | iex
     ```
   - macOS / Linux:
     ```bash
     curl -fsSL https://antigravity.google/cli/install.sh | sh
     ```
   - Run `agy` once to sign in, and verify `agy usage --json` works.

## Installation

### Option 1: Install via `agy` CLI
```bash
agy plugin install <path-or-repo-url>
```

### Option 2: Manual install
Copy this folder to `~/.gemini/config/plugins/antigravity-usage/` (`%USERPROFILE%\.gemini\config\plugins\antigravity-usage\` on Windows) and restart the Antigravity App.

## Development

```bash
npm install
npm run build
```
