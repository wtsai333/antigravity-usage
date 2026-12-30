import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const updatedEl = document.getElementById('updated-at');
const errorEl = document.getElementById('error-box');
const errorTextEl = document.getElementById('error-text');
const errorActionsEl = document.getElementById('error-actions');
const installAgyBtn = document.getElementById('install-agy-btn');
const groupsEl = document.getElementById('groups');
const refreshBtn = document.getElementById('refresh-btn');
const autoRefreshCheckbox = document.getElementById('auto-refresh');
const autoRefreshLabelEl = document.getElementById('auto-refresh-label');
const intervalSelect = document.getElementById('refresh-interval');
const themeToggleEl = document.getElementById('theme-toggle');
const themeButtons = Array.from(document.querySelectorAll('.theme-btn'));

const TRANSLATIONS = {
  'zh-Hant': {
    title: 'Antigravity AI 用量',
    loading: '正在載入額度資訊…',
    loadingBody: '正在讀取 Antigravity 額度…',
    lastUpdated: (t) => `最後更新：${t}`,
    autoRefresh: '自動更新',
    refresh: '重新整理',
    refreshing: '更新中…',
    emptyGroups: '目前沒有可顯示的模型額度群組。',
    weeklyLimit: '每週剩餘上限',
    fiveHourLimit: '5 小時剩餘上限',
    usedWeeklySub: (d) => `你已使用部分每週上限，該上限將於 ${d} 後完全重設。`,
    usedFiveHourSub: (d) => `你已使用部分 5 小時上限，該上限將於 ${d} 後完全重設。`,
    geminiGroup: 'Gemini 模型',
    claudeGptGroup: 'Claude 與 GPT 模型',
    modelsPrefix: '此群組包含模型：',
    noDataError: '伺服器未回傳 structuredContent 資料。',
    fetchError: '無法取得用量資訊',
    connectError: '連線至 Antigravity Host 失敗：',
    jsError: 'JS 執行錯誤：',
    asyncError: '非同步錯誤：',
    installAgy: '一鍵安裝 agy CLI',
    installingAgy: '正在安裝 agy CLI…',
    installSuccess: 'agy CLI 安裝完成，正在重新讀取額度…',
    days: (n) => `${n} 天`,
    hours: (n) => `${n} 小時`,
    minutes: (n) => `${n} 分鐘`,
    creditsHeading: '模型點數',
    overageTitle: '啟用 AI 點數超額使用',
    overageSub: '開啟後，Antigravity 會在模型配額用盡時，使用你的 AI 點數來處理模型要求。Antigravity 一律會優先使用你的模型配額，之後才會使用 AI 點數。',
    creditsBalance: '可用 AI 點數：—',
    creditsBalanceTip: 'agy CLI 目前未提供 AI 點數餘額查詢',
    viewActivity: '查看活動記錄',
    getMoreCredits: '取得更多 AI 點數',
    themeLabel: '主題',
    themeSystem: '跟隨系統',
    themeLight: '淺色模式',
    themeDark: '深色模式',
  },
  'zh-Hans': {
    title: 'Antigravity AI 用量',
    loading: '正在加载额度信息…',
    loadingBody: '正在读取 Antigravity 额度…',
    lastUpdated: (t) => `最后更新：${t}`,
    autoRefresh: '自动更新',
    refresh: '刷新',
    refreshing: '更新中…',
    emptyGroups: '当前没有可显示的模型额度分组。',
    weeklyLimit: '每周剩余上限',
    fiveHourLimit: '5 小时剩余上限',
    usedWeeklySub: (d) => `你已使用部分每周上限，该上限将在 ${d} 后完全重置。`,
    usedFiveHourSub: (d) => `你已使用部分 5 小时上限，该上限将在 ${d} 后完全重置。`,
    geminiGroup: 'Gemini 模型',
    claudeGptGroup: 'Claude 与 GPT 模型',
    modelsPrefix: '此分组包含模型：',
    noDataError: '服务器未返回 structuredContent 数据。',
    fetchError: '无法获取用量信息',
    connectError: '连接 Antigravity Host 失败：',
    jsError: 'JS 执行错误：',
    asyncError: '异步错误：',
    installAgy: '一键安装 agy CLI',
    installingAgy: '正在安装 agy CLI…',
    installSuccess: 'agy CLI 安装完成，正在重新读取额度…',
    days: (n) => `${n} 天`,
    hours: (n) => `${n} 小时`,
    minutes: (n) => `${n} 分钟`,
    creditsHeading: '模型点数',
    overageTitle: '启用 AI 点数超额使用',
    overageSub: '开启后，Antigravity 会在模型配额用尽时，使用你的 AI 点数来处理模型请求。Antigravity 始终会优先使用你的模型配额，之后才会使用 AI 点数。',
    creditsBalance: '可用 AI 点数：—',
    creditsBalanceTip: 'agy CLI 当前未提供 AI 点数余额查询',
    viewActivity: '查看活动记录',
    getMoreCredits: '获取更多 AI 点数',
    themeLabel: '主题',
    themeSystem: '跟随系统',
    themeLight: '浅色模式',
    themeDark: '深色模式',
  },
  ja: {
    title: 'Antigravity AI 使用量',
    loading: 'クォータ情報を読み込み中…',
    loadingBody: 'Antigravity のクォータを取得中…',
    lastUpdated: (t) => `最終更新：${t}`,
    autoRefresh: '自動更新',
    refresh: '更新',
    refreshing: '更新中…',
    emptyGroups: '表示できるモデルグループがありません。',
    weeklyLimit: '週間残り上限',
    fiveHourLimit: '5時間残り上限',
    usedWeeklySub: (d) => `週間上限の一部を使用済みです。${d}後に完全リセットされます。`,
    usedFiveHourSub: (d) => `5時間上限の一部を使用済みです。${d}後に完全リセットされます。`,
    geminiGroup: 'Gemini モデル',
    claudeGptGroup: 'Claude と GPT モデル',
    modelsPrefix: '対象モデル：',
    noDataError: 'サーバーから structuredContent が返されませんでした。',
    fetchError: '使用量情報を取得できませんでした',
    connectError: 'Antigravity Host への接続に失敗しました：',
    jsError: 'JS 実行エラー：',
    asyncError: '非同期エラー：',
    installAgy: 'agy CLI をインストール',
    installingAgy: 'agy CLI をインストール中…',
    installSuccess: 'agy CLI のインストールが完了しました。再読み込み中…',
    days: (n) => `${n}日`,
    hours: (n) => `${n}時間`,
    minutes: (n) => `${n}分`,
    creditsHeading: 'モデルクレジット',
    overageTitle: 'AI クレジットの超過使用を有効にする',
    overageSub: '有効にすると、モデルクォータを使い切った際に AI クレジットを使用してモデルリクエストを処理します。常にモデルクォータが優先されます。',
    creditsBalance: '利用可能な AI クレジット：—',
    creditsBalanceTip: 'agy CLI は現在クレジット残高を返しません',
    viewActivity: 'アクティビティを表示',
    getMoreCredits: 'AI クレジットを追加取得',
    themeLabel: 'テーマ',
    themeSystem: 'システム設定',
    themeLight: 'ライト',
    themeDark: 'ダーク',
  },
  ko: {
    title: 'Antigravity AI 사용량',
    loading: '할당량 정보를 불러오는 중…',
    loadingBody: 'Antigravity 할당량을 읽는 중…',
    lastUpdated: (t) => `마지막 업데이트: ${t}`,
    autoRefresh: '자동 새로고침',
    refresh: '새로고침',
    refreshing: '업데이트 중…',
    emptyGroups: '표시할 모델 할당량 그룹이 없습니다.',
    weeklyLimit: '주간 잔여 한도',
    fiveHourLimit: '5시간 잔여 한도',
    usedWeeklySub: (d) => `주간 한도의 일부를 사용했으며, ${d} 후에 완전히 초기화됩니다.`,
    usedFiveHourSub: (d) => `5시간 한도의 일부를 사용했으며, ${d} 후에 완전히 초기화됩니다.`,
    geminiGroup: 'Gemini 모델',
    claudeGptGroup: 'Claude 및 GPT 모델',
    modelsPrefix: '포함된 모델: ',
    noDataError: '서버에서 structuredContent 데이터를 반환하지 않았습니다.',
    fetchError: '사용량 정보를 가져올 수 없습니다',
    connectError: 'Antigravity Host 연결 실패: ',
    jsError: 'JS 실행 오류: ',
    asyncError: '비동기 오류: ',
    installAgy: 'agy CLI 설치',
    installingAgy: 'agy CLI 설치 중…',
    installSuccess: 'agy CLI 설치 완료, 할당량을 다시 불러오는 중…',
    days: (n) => `${n}일`,
    hours: (n) => `${n}시간`,
    minutes: (n) => `${n}분`,
    creditsHeading: '모델 크레딧',
    overageTitle: 'AI 크레딧 초과 사용 활성화',
    overageSub: '활성화하면 모델 할당량이 소진되었을 때 AI 크레딧을 사용하여 요청을 처리합니다. 항상 모델 할당량이 우선 사용됩니다.',
    creditsBalance: '사용 가능한 AI 크레딧: —',
    creditsBalanceTip: 'agy CLI는 현재 크레딧 잔액을 제공하지 않습니다',
    viewActivity: '활동 기록 보기',
    getMoreCredits: 'AI 크레딧 더 받기',
    themeLabel: '테마',
    themeSystem: '시스템 기본값',
    themeLight: '라이트 모드',
    themeDark: '다크 모드',
  },
  en: {
    title: 'Antigravity AI Usage',
    loading: 'Loading quota...',
    loadingBody: 'Fetching Antigravity quota...',
    lastUpdated: (t) => `Last updated: ${t}`,
    autoRefresh: 'Auto-refresh',
    refresh: 'Refresh',
    refreshing: 'Refreshing...',
    emptyGroups: 'No model quota groups available.',
    weeklyLimit: 'Weekly Limit Remaining',
    fiveHourLimit: 'Five Hour Limit Remaining',
    usedWeeklySub: (d) => `You have used some of your weekly limit, it will fully refresh in ${d}.`,
    usedFiveHourSub: (d) => `You have used some of your 5-hour limit, it will fully refresh in ${d}.`,
    geminiGroup: 'Gemini Models',
    claudeGptGroup: 'Claude and GPT models',
    modelsPrefix: 'Models within this group: ',
    noDataError: 'Server did not return structuredContent.',
    fetchError: 'Failed to fetch usage data',
    connectError: 'Failed to connect to Antigravity Host: ',
    jsError: 'JS runtime error: ',
    asyncError: 'Async error: ',
    installAgy: 'Install agy CLI',
    installingAgy: 'Installing agy CLI...',
    installSuccess: 'agy CLI installed, reloading quota...',
    days: (n) => `${n} days`,
    hours: (n) => `${n} hours`,
    minutes: (n) => `${n} minutes`,
    creditsHeading: 'Model Credits',
    overageTitle: 'Enable AI Credits overage',
    overageSub: 'When enabled, Antigravity uses your AI Credits when model quota runs out. Model quota is always used first.',
    creditsBalance: 'Available AI Credits: —',
    creditsBalanceTip: 'Credit balance is not exposed by agy CLI',
    viewActivity: 'View activity',
    getMoreCredits: 'Get more AI Credits',
    themeLabel: 'Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
  },
};

function resolveLocaleTag(rawLocale) {
  const tag = (rawLocale || navigator.language || 'en').toLowerCase();
  if (tag.startsWith('zh')) {
    if (tag.includes('hant') || tag.includes('tw') || tag.includes('hk') || tag.includes('mo')) {
      return { key: 'zh-Hant', bcp47: rawLocale || 'zh-TW' };
    }
    return { key: 'zh-Hans', bcp47: rawLocale || 'zh-CN' };
  }
  if (tag.startsWith('ja')) return { key: 'ja', bcp47: rawLocale || 'ja-JP' };
  if (tag.startsWith('ko')) return { key: 'ko', bcp47: rawLocale || 'ko-KR' };
  return { key: 'en', bcp47: rawLocale || 'en-US' };
}

let currentLocale = resolveLocaleTag();
let lastPayload = null;
let lastHostContext = null;
let currentTheme = 'system';
let isLoading = false;
let hasRenderedData = false;
let prefsHydrated = false;
let refreshTimer = null;

function t() {
  return TRANSLATIONS[currentLocale.key] || TRANSLATIONS.en;
}

function applyLocale(rawLocale) {
  currentLocale = resolveLocaleTag(rawLocale);
  document.documentElement.lang = currentLocale.bcp47;
  const strings = t();
  document.title = strings.title;
  autoRefreshLabelEl.textContent = strings.autoRefresh;
  refreshBtn.textContent = isLoading ? strings.refreshing : strings.refresh;
  installAgyBtn.textContent = strings.installAgy;
  if (themeToggleEl) themeToggleEl.setAttribute('aria-label', strings.themeLabel);
  for (const btn of themeButtons) {
    const mode = btn.dataset.themeValue;
    const label = mode === 'light'
      ? strings.themeLight
      : mode === 'dark'
        ? strings.themeDark
        : strings.themeSystem;
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }
  if (!hasRenderedData) {
    updatedEl.textContent = strings.loading;
    const emptyEl = document.getElementById('empty-loading');
    if (emptyEl) emptyEl.textContent = strings.loadingBody;
  } else if (lastPayload) {
    renderPayload(lastPayload);
  }
}

function showError(msg, showInstall = false) {
  errorEl.hidden = false;
  errorTextEl.textContent = msg;
  errorActionsEl.hidden = !showInstall;
}

function showFatalError(prefix, err) {
  const msg = err instanceof Error ? `${err.message}\n${err.stack || ''}` : String(err);
  showError(`${prefix}${msg}`, false);
}

window.addEventListener('error', (e) => {
  showFatalError(t().jsError, e.error || e.message);
});
window.addEventListener('unhandledrejection', (e) => {
  showFatalError(t().asyncError, e.reason);
});

function formatLocalTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(currentLocale.bcp47, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function formatDuration(iso) {
  if (!iso) return '';
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return '';
  const diffMs = target - Date.now();
  if (diffMs <= 0) return '';
  const totalMins = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  const strings = t();
  const parts = [];
  if (days > 0) parts.push(strings.days(days));
  if (hours > 0) parts.push(strings.hours(hours));
  if (days === 0 && mins > 0) parts.push(strings.minutes(mins));
  return parts.join(' ');
}

function localizeGroupName(name) {
  if (!name) return 'Models';
  const lower = name.toLowerCase();
  if (lower === 'gemini models') return t().geminiGroup;
  if (lower === 'claude and gpt models') return t().claudeGptGroup;
  return name;
}

function localizeGroupDescription(desc) {
  if (!desc) return '';
  const prefix = 'Models within this group: ';
  if (desc.startsWith(prefix)) {
    return t().modelsPrefix + desc.slice(prefix.length);
  }
  return desc;
}

function localizeBucketName(bucket) {
  if (bucket.window === 'weekly' || bucket.id?.includes('weekly')) return t().weeklyLimit;
  if (bucket.window === '5h' || bucket.id?.includes('5h')) return t().fiveHourLimit;
  return bucket.name || bucket.window || bucket.id;
}

function localizeBucketSubtitle(bucket, pct) {
  if (pct >= 100 && !bucket.description && !bucket.reset_time) return '';
  const duration = formatDuration(bucket.reset_time);
  if (duration) {
    if (bucket.window === 'weekly' || bucket.id?.includes('weekly')) {
      return t().usedWeeklySub(duration);
    }
    if (bucket.window === '5h' || bucket.id?.includes('5h')) {
      return t().usedFiveHourSub(duration);
    }
  }
  return bucket.description || '';
}

function ringToneClass(pct) {
  if (pct >= 50) return 'ring-ok';
  if (pct >= 20) return 'ring-warn';
  return 'ring-low';
}

function createInfoIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '15');
  svg.setAttribute('height', '15');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.3');

  const circle = document.createElementNS(ns, 'circle');
  circle.setAttribute('cx', '8');
  circle.setAttribute('cy', '8');
  circle.setAttribute('r', '6.5');

  const line = document.createElementNS(ns, 'line');
  line.setAttribute('x1', '8');
  line.setAttribute('y1', '7');
  line.setAttribute('x2', '8');
  line.setAttribute('y2', '11.5');
  line.setAttribute('stroke-linecap', 'round');

  const dot = document.createElementNS(ns, 'circle');
  dot.setAttribute('cx', '8');
  dot.setAttribute('cy', '4.8');
  dot.setAttribute('r', '0.6');
  dot.setAttribute('fill', 'currentColor');

  svg.append(circle, line, dot);
  return svg;
}

function createProgressRing(pct) {
  const ns = 'http://www.w3.org/2000/svg';
  const r = 13;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - pct / 100);

  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 34 34');
  svg.setAttribute('class', 'ring-svg');

  const track = document.createElementNS(ns, 'circle');
  track.setAttribute('cx', '17');
  track.setAttribute('cy', '17');
  track.setAttribute('r', String(r));
  track.setAttribute('class', 'ring-track');

  const fill = document.createElementNS(ns, 'circle');
  fill.setAttribute('cx', '17');
  fill.setAttribute('cy', '17');
  fill.setAttribute('r', String(r));
  fill.setAttribute('class', `ring-fill ${ringToneClass(pct)}`);
  fill.setAttribute('stroke-dasharray', circumference.toFixed(2));
  fill.setAttribute('stroke-dashoffset', offset.toFixed(2));

  svg.append(track, fill);
  return svg;
}

function setLoading(loading, silent = false) {
  isLoading = loading;
  if (silent) return;
  refreshBtn.disabled = loading;
  refreshBtn.textContent = loading ? t().refreshing : t().refresh;
}

function clearHostStyleVariables(variables) {
  if (!variables) return;
  for (const key of Object.keys(variables)) {
    const cssVar = key.startsWith('--') ? key : `--${key}`;
    document.documentElement.style.removeProperty(cssVar);
  }
}

function applyThemePreference(mode) {
  currentTheme = mode === 'light' || mode === 'dark' ? mode : 'system';
  for (const btn of themeButtons) {
    const active = btn.dataset.themeValue === currentTheme;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
  if (currentTheme === 'system') {
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.colorScheme = '';
    if (lastHostContext?.theme) applyDocumentTheme(lastHostContext.theme);
    if (lastHostContext?.styles?.variables) {
      applyHostStyleVariables(lastHostContext.styles.variables);
    }
    return;
  }
  clearHostStyleVariables(lastHostContext?.styles?.variables);
  document.documentElement.setAttribute('data-theme', currentTheme);
  document.documentElement.style.colorScheme = currentTheme;
  applyDocumentTheme(currentTheme);
}

function applyPreferences(prefs) {
  if (!prefs) return;
  if (typeof prefs.autoRefresh === 'boolean') {
    autoRefreshCheckbox.checked = prefs.autoRefresh;
  }
  if (prefs.intervalSeconds !== undefined) {
    intervalSelect.value = String(prefs.intervalSeconds);
  }
  if (prefs.theme) {
    applyThemePreference(prefs.theme);
  }
  scheduleAutoRefresh();
}

function renderPayload(payload) {
  if (!payload) return;
  if (!prefsHydrated && payload.preferences) {
    prefsHydrated = true;
    applyPreferences(payload.preferences);
  }
  lastPayload = payload;
  hasRenderedData = true;
  const strings = t();

  if (payload.fetchedAt) {
    updatedEl.textContent = strings.lastUpdated(formatLocalTime(payload.fetchedAt));
  }

  if (!payload.ok) {
    showError(payload.error || strings.fetchError, Boolean(payload.missingAgy));
    return;
  }

  errorEl.hidden = true;
  errorActionsEl.hidden = true;
  const data = payload.data || {};
  const groups = Array.isArray(data.groups) ? data.groups : [];

  if (groups.length === 0) {
    groupsEl.innerHTML = `<div class="empty">${strings.emptyGroups}</div>`;
    return;
  }

  groupsEl.innerHTML = '';
  for (const group of groups) {
    const section = document.createElement('section');
    section.className = 'group-section';

    const heading = document.createElement('div');
    heading.className = 'group-heading';
    const title = document.createElement('h2');
    title.textContent = localizeGroupName(group.name);
    heading.appendChild(title);

    const descText = localizeGroupDescription(group.description);
    let tooltipEl = null;
    if (descText) {
      const infoBtn = document.createElement('button');
      infoBtn.type = 'button';
      infoBtn.className = 'info-btn';
      infoBtn.title = descText;
      infoBtn.setAttribute('aria-label', descText);
      infoBtn.appendChild(createInfoIcon());
      heading.appendChild(infoBtn);

      tooltipEl = document.createElement('p');
      tooltipEl.className = 'group-tooltip';
      tooltipEl.hidden = true;
      tooltipEl.textContent = descText;

      infoBtn.addEventListener('click', () => {
        tooltipEl.hidden = !tooltipEl.hidden;
      });
    }

    section.appendChild(heading);
    if (tooltipEl) section.appendChild(tooltipEl);

    const card = document.createElement('div');
    card.className = 'card';

    const buckets = Array.isArray(group.buckets) ? group.buckets : [];
    for (const bucket of buckets) {
      const raw = typeof bucket.remaining_fraction === 'number'
        ? bucket.remaining_fraction
        : 0;
      const pct = Math.max(0, Math.min(100, Math.round(raw * 100)));

      const row = document.createElement('div');
      row.className = 'bucket-row';

      const left = document.createElement('div');
      left.className = 'bucket-info';
      const titleEl = document.createElement('div');
      titleEl.className = 'bucket-title';
      titleEl.textContent = localizeBucketName(bucket);
      left.appendChild(titleEl);

      const subText = localizeBucketSubtitle(bucket, pct);
      if (subText) {
        const subEl = document.createElement('div');
        subEl.className = 'bucket-sub';
        subEl.textContent = subText;
        left.appendChild(subEl);
      }

      const right = document.createElement('div');
      right.className = 'bucket-right';
      const pctEl = document.createElement('span');
      pctEl.className = 'bucket-pct';
      pctEl.textContent = `${pct}%`;
      right.append(pctEl, createProgressRing(pct));

      row.append(left, right);
      card.appendChild(row);
    }

    section.appendChild(card);
    groupsEl.appendChild(section);
  }
}

const app = new App({ name: 'antigravity-usage', version: '1.0.0' }, {});

app.ontoolinput = () => {
  setLoading(true);
};

app.ontoolresult = (result) => {
  setLoading(false);
  if (result?.structuredContent) {
    renderPayload(result.structuredContent);
    return;
  }
  const fallbackText = (result?.content || [])
    .map((c) => c?.text)
    .filter(Boolean)
    .join('\n');
  if (fallbackText) {
    hasRenderedData = true;
    showError(fallbackText, false);
  }
};

app.onhostcontextchanged = (ctx) => {
  lastHostContext = { ...(lastHostContext || {}), ...(ctx || {}) };
  if (currentTheme === 'system') {
    applyThemePreference('system');
  }
  if (ctx?.locale) applyLocale(ctx.locale);
};

async function refreshNow(silent = false) {
  if (isLoading) return;
  setLoading(true, silent);
  try {
    const result = await app.callServerTool({
      name: 'refresh_usage',
      arguments: {},
    });
    if (result?.structuredContent) {
      renderPayload(result.structuredContent);
    } else {
      const fallbackText = (result?.content || [])
        .map((c) => c?.text)
        .filter(Boolean)
        .join('\n');
      showError(fallbackText || t().noDataError, false);
    }
  } catch (err) {
    showError(err instanceof Error ? err.message : String(err), false);
  } finally {
    setLoading(false, silent);
  }
}

async function handleInstallAgy() {
  installAgyBtn.disabled = true;
  installAgyBtn.textContent = t().installingAgy;
  try {
    const result = await app.callServerTool({
      name: 'install_agy',
      arguments: {},
    });
    const sc = result?.structuredContent;
    if (sc?.ok) {
      showError(t().installSuccess, false);
      await refreshNow(false);
    } else {
      showError(sc?.error || 'Install failed', true);
    }
  } catch (err) {
    showError(err instanceof Error ? err.message : String(err), true);
  } finally {
    installAgyBtn.disabled = false;
    installAgyBtn.textContent = t().installAgy;
  }
}

installAgyBtn.addEventListener('click', handleInstallAgy);

function scheduleAutoRefresh() {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
  intervalSelect.disabled = !autoRefreshCheckbox.checked;
  if (autoRefreshCheckbox.checked) {
    const seconds = Math.max(3, Number(intervalSelect.value) || 3);
    refreshTimer = setInterval(() => refreshNow(true), seconds * 1000);
  }
}

async function persistPreferences() {
  prefsHydrated = true;
  try {
    await app.callServerTool({
      name: 'save_preferences',
      arguments: {
        autoRefresh: autoRefreshCheckbox.checked,
        intervalSeconds: Number(intervalSelect.value) || 3,
        theme: currentTheme,
      },
    });
  } catch {
    // Non-fatal if view is closing or host not ready.
  }
}

refreshBtn.addEventListener('click', () => refreshNow(false));
autoRefreshCheckbox.addEventListener('change', () => {
  scheduleAutoRefresh();
  persistPreferences();
});
intervalSelect.addEventListener('change', () => {
  scheduleAutoRefresh();
  persistPreferences();
});
for (const btn of themeButtons) {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.themeValue || 'system';
    applyThemePreference(mode);
    persistPreferences();
  });
}

applyLocale(navigator.language);

try {
  await app.connect();
  const ctx = app.getHostContext();
  lastHostContext = ctx || null;
  applyThemePreference(currentTheme);
  if (ctx?.locale) applyLocale(ctx.locale);
  scheduleAutoRefresh();

  setTimeout(() => {
    if (!hasRenderedData) {
      isLoading = false;
      refreshNow();
    }
  }, 200);
} catch (err) {
  setLoading(false);
  showFatalError(t().connectError, err);
}
