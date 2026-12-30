import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.basename(__dirname) === 'dist'
  ? path.dirname(__dirname)
  : __dirname;
const APP_URI = 'ui://antigravity-usage/app.html';
const DEFAULT_HTML_PATH = path.join(PLUGIN_ROOT, 'dist', 'app.html');
const VALID_INTERVALS = new Set([3, 5, 10, 30, 60]);
const VALID_THEMES = new Set(['system', 'light', 'dark']);
const DEFAULT_PREFS = {
  autoRefresh: true,
  intervalSeconds: 3,
  overageEnabled: true,
  theme: 'system',
};

function resolveDataDir() {
  const arg = process.argv.find((a) => a.startsWith('--data-dir='));
  if (arg) {
    const val = arg.slice('--data-dir='.length).trim();
    if (val && val !== '${PLUGIN_DATA}') return val;
  }
  return path.join(PLUGIN_ROOT, '.data');
}

const DATA_DIR = resolveDataDir();
const PREFS_PATH = path.join(DATA_DIR, 'preferences.json');

function normalizePrefs(raw) {
  const autoRefresh = typeof raw?.autoRefresh === 'boolean'
    ? raw.autoRefresh
    : DEFAULT_PREFS.autoRefresh;
  const intervalNum = Number(raw?.intervalSeconds);
  const intervalSeconds = VALID_INTERVALS.has(intervalNum)
    ? intervalNum
    : DEFAULT_PREFS.intervalSeconds;
  const overageEnabled = typeof raw?.overageEnabled === 'boolean'
    ? raw.overageEnabled
    : DEFAULT_PREFS.overageEnabled;
  const theme = VALID_THEMES.has(raw?.theme)
    ? raw.theme
    : DEFAULT_PREFS.theme;
  return { autoRefresh, intervalSeconds, overageEnabled, theme };
}

function loadPreferences() {
  try {
    if (!existsSync(PREFS_PATH)) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(readFileSync(PREFS_PATH, 'utf8'));
    return normalizePrefs(parsed);
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function savePreferences(next) {
  const current = loadPreferences();
  const merged = normalizePrefs({ ...current, ...next });
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(PREFS_PATH, JSON.stringify(merged, null, 2), 'utf8');
  return merged;
}

async function resolveAgyPath() {
  if (process.env.AGY_BIN && existsSync(process.env.AGY_BIN)) {
    return process.env.AGY_BIN;
  }
  const home = os.homedir();
  const candidates = process.platform === 'win32'
    ? [
        process.env.LOCALAPPDATA
          ? path.join(process.env.LOCALAPPDATA, 'agy', 'bin', 'agy.exe')
          : '',
        path.join(home, 'AppData', 'Local', 'agy', 'bin', 'agy.exe'),
        path.join(home, '.agy', 'bin', 'agy.exe'),
        path.join(home, '.gemini', 'antigravity', 'bin', 'agy.exe'),
      ]
    : [
        path.join(home, '.agy', 'bin', 'agy'),
        path.join(home, '.local', 'bin', 'agy'),
        path.join(home, '.antigravity', 'bin', 'agy'),
        path.join(home, '.gemini', 'antigravity', 'bin', 'agy'),
        path.join(home, 'bin', 'agy'),
        '/opt/homebrew/bin/agy',
        '/usr/local/bin/agy',
        '/usr/bin/agy',
        '/Applications/Antigravity.app/Contents/Resources/bin/agy',
      ];

  for (const candidate of candidates) {
    if (candidate && existsSync(candidate)) {
      return candidate;
    }
  }

  // Electron GUI apps on macOS/Linux often don't inherit shell PATH from ~/.zshrc or ~/.bashrc.
  if (process.platform !== 'win32') {
    for (const shell of ['/bin/zsh', '/bin/bash', '/bin/sh']) {
      if (!existsSync(shell)) continue;
      try {
        const { stdout } = await execFileAsync(shell, ['-lc', 'command -v agy'], {
          timeout: 3000,
        });
        const resolved = stdout.trim().split(/\r?\n/)[0]?.trim();
        if (resolved && existsSync(resolved)) {
          return resolved;
        }
      } catch {
        // Continue trying next shell.
      }
    }
  }

  return 'agy';
}

function formatSummaryText(data) {
  const groups = data?.groups ?? [];
  if (groups.length === 0) {
    return 'No usage groups returned by agy usage.';
  }
  const lines = [];
  for (const group of groups) {
    const buckets = (group.buckets ?? []).map((b) => {
      const pct = typeof b.remaining_fraction === 'number'
        ? `${Math.round(b.remaining_fraction * 100)}%`
        : 'N/A';
      const reset = b.reset_time ? ` (resets ${b.reset_time})` : '';
      return `${b.name || b.window}: ${pct}${reset}`;
    });
    lines.push(`${group.name}: ${buckets.join(' | ')}`);
  }
  return lines.join('\n');
}

async function installAgyCli() {
  try {
    if (process.platform === 'win32') {
      await execFileAsync(
        'powershell.exe',
        ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', 'irm https://antigravity.google/cli/install.ps1 | iex'],
        { timeout: 120000, windowsHide: true, maxBuffer: 1024 * 1024 }
      );
    } else {
      await execFileAsync(
        '/bin/sh',
        ['-c', 'curl -fsSL https://antigravity.google/cli/install.sh | sh'],
        { timeout: 120000, maxBuffer: 1024 * 1024 }
      );
    }
    const agyPath = await resolveAgyPath();
    return { ok: true, agyPath };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const stderr = err && typeof err === 'object' && 'stderr' in err ? String(err.stderr || '').trim() : '';
    return {
      ok: false,
      error: stderr ? `${message}\n${stderr}` : message,
    };
  }
}

async function fetchUsage() {
  const agyBin = await resolveAgyPath();
  const fetchedAt = new Date().toISOString();
  try {
    const { stdout } = await execFileAsync(agyBin, ['usage', '--json'], {
      timeout: 15000,
      windowsHide: true,
      maxBuffer: 1024 * 1024,
    });
    const parsed = JSON.parse(stdout);
    const data = parsed?.command?.data ?? null;
    if (!data) {
      return {
        ok: false,
        fetchedAt,
        error: 'agy usage --json returned no command.data payload.',
      };
    }
    return {
      ok: true,
      fetchedAt,
      data,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const stderr = err && typeof err === 'object' && 'stderr' in err ? String(err.stderr || '').trim() : '';
    const isEnoent = err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT';
    if (isEnoent) {
      const installCmd = process.platform === 'win32'
        ? 'irm https://antigravity.google/cli/install.ps1 | iex'
        : 'curl -fsSL https://antigravity.google/cli/install.sh | sh';
      return {
        ok: false,
        missingAgy: true,
        fetchedAt,
        error: `找不到 agy CLI（${message}）。\n請點擊下方按鈕自動安裝，或在終端機執行：\n${installCmd}`,
      };
    }
    const detail = stderr ? `${message}\n${stderr}` : message;
    return {
      ok: false,
      fetchedAt,
      error: `Failed to run ${agyBin} usage --json: ${detail}`,
    };
  }
}

const server = new Server(
  {
    name: 'antigravity-usage',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'open_usage',
      title: 'AI 用量',
      description: '開啟 Antigravity AI 用量儀表板，顯示各模型池的 5 小時與每週剩餘額度。',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      _meta: {
        ui: { resourceUri: APP_URI },
        'com.google.antigravity/ui': {
          entrypoints: [{ type: 'global', title: 'AI 用量' }],
        },
      },
    },
    {
      name: 'refresh_usage',
      title: 'Refresh AI Usage',
      description: 'Fetch latest Antigravity usage quota from agy CLI.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      _meta: {
        ui: { visibility: ['app'] },
      },
    },
    {
      name: 'install_agy',
      title: 'Install agy CLI',
      description: 'Install the official Antigravity CLI (agy) on this computer.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      _meta: {
        ui: { visibility: ['app'] },
      },
    },
    {
      name: 'save_preferences',
      title: 'Save UI Preferences',
      description: 'Persist auto-refresh and toggle preferences for the usage dashboard.',
      inputSchema: {
        type: 'object',
        properties: {
          autoRefresh: { type: 'boolean' },
          intervalSeconds: { type: 'number' },
          overageEnabled: { type: 'boolean' },
          theme: { type: 'string', enum: ['system', 'light', 'dark'] },
        },
        additionalProperties: false,
      },
      _meta: {
        ui: { visibility: ['app'] },
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === 'install_agy') {
    const installRes = await installAgyCli();
    return {
      content: [{ type: 'text', text: installRes.ok ? `Installed agy at ${installRes.agyPath}` : installRes.error }],
      structuredContent: installRes,
      isError: false,
    };
  }
  if (name === 'save_preferences') {
    const saved = savePreferences(args || {});
    return {
      content: [{ type: 'text', text: JSON.stringify(saved) }],
      structuredContent: { ok: true, preferences: saved },
      isError: false,
    };
  }
  if (name !== 'open_usage' && name !== 'refresh_usage') {
    throw new Error(`Unknown tool: ${name}`);
  }
  const result = await fetchUsage();
  result.preferences = loadPreferences();
  const text = result.ok
    ? formatSummaryText(result.data)
    : result.error;
  return {
    content: [{ type: 'text', text }],
    structuredContent: result,
    isError: name === 'open_usage' ? !result.ok : false,
  };
});

server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: APP_URI,
      name: 'Antigravity AI Usage Dashboard',
      mimeType: 'text/html;profile=mcp-app',
    },
  ],
}));

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  if (request.params.uri !== APP_URI) {
    throw new Error(`Unknown resource: ${request.params.uri}`);
  }
  const htmlPath = process.env.USAGE_APP_HTML || DEFAULT_HTML_PATH;
  const html = readFileSync(htmlPath, 'utf8');
  return {
    contents: [
      {
        uri: APP_URI,
        mimeType: 'text/html;profile=mcp-app',
        text: html,
        _meta: {
          ui: { prefersBorder: false },
        },
      },
    ],
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);
