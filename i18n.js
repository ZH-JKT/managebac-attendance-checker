// Bilingual i18n dictionary (Chinese + English) for ManageBac Attendance Checker

const I18N = {
  zh: {
    appTitle: 'ManageBac 考勤遗漏检查器',
    appSubtitle: '打开 ManageBac 自动读取你的班级列表，勾选后批量核对考勤遗漏并记录直达链接',
    safetyBadge: '🔒 严格只读 · 100% 本地运行 · 不上传数据',
    langSwitchLabel: 'EN',
    step1Title: '1. 选择要检查的班级',
    selectedCount: '已选 {n} 个班',
    tabAutoMB: '自动识别 MB',
    tabBookmarks: 'Chrome 书签',
    tabManual: '手动粘贴',
    mbOriginPlaceholder: '打开 ManageBac 后自动识别学校网址',
    btnSearchClasses: '搜索班级',
    scopeMy: 'My Classes（我的班级）',
    scopeAll: 'All Classes（全校班级）',
    btnSelectAll: '✓ 一键全选 ({n})',
    btnSelectFiltered: '✓ 全选筛选 ({n})',
    btnSelectAllSimple: '✓ 一键全选',
    btnDeselectAll: '✕ 取消全选',
    progOther: '其他',
    filterClassesPlaceholder: '筛选班级名称（如 Grade 9 / Chinese / Math）...',
    detectingMB: '正在检测已打开的 ManageBac 标签页…',
    emptyMyClasses: '请先在 Chrome 中打开并登录你的 ManageBac 页面，插件会自动识别并列出你的所有班级。',
    noMatchedFilter: '没有匹配当前筛选条件的班级',
    btnRefreshBookmarks: '↻ 刷新书签',
    scanningBookmarks: '正在扫描 Chrome 书签...',
    noBookmarkClasses: '未在 Chrome 书签中找到 ManageBac 班级链接。<br>建议使用「自动识别 MB」直接读取你的班级。',
    bookmarkReadError: '读取书签失败：{err}',
    classesCountBadge: '{n} 个班',
    previewShow: '查看班级列表 ▾',
    previewHide: '收起班级列表 ▴',
    manualLabel: '每行粘贴一个 ManageBac 班级链接',
    manualInfo: '自动识别网址中的班级 ID 并去重。',
    manualParsedCount: '已识别 {n} 个有效 ManageBac 班级链接。',
    step2Title: '2. 日期范围与扫描设置',
    startDateLabel: '开始日期',
    endDateLabel: '结束日期',
    concurrencyLabel: '并发后台标签页数（扫完自动关闭）',
    conc2: '2 个（最温和 · 防限流）',
    conc3: '3 个（推荐 · 稳定防 429 限流）',
    conc4: '4 个（较快）',
    conc5: '5 个（极速 · 偶发限流会自动重试）',
    teacherMapSummary: '▸ 自定义老师对照表（可选 · {status}）',
    teacherMapUnset: '未配置',
    teacherMapLoaded: '已加载 {n} 条',
    teacherMapPlaceholder: '可直接从 Excel / Google Sheet 复制两列粘贴（班级 + 老师）：\nG9 Phase 5B\tMr. Zhang\nG8 Phase 3A\tMs. Li',
    teacherMapHelp: '仅保存在你的本地浏览器中，用于将遗漏结果自动匹配到任课老师。',
    btnStartScan: '开始检查',
    btnStartScanCount: '开始检查（{n} 个班）',
    btnPause: '暂停',
    btnResume: '继续',
    btnStop: '停止',
    btnRecheckMissing: '↻ 仅复查上次有遗漏的 {n} 个班',
    btnRetryFailed: '↻ 仅重试失败的 {n} 个班',
    footnote: '提示：扫描期间会在后台静默打开少量非激活标签页读取实时考勤状态，请勿手动关闭它们，检查结束或停止时会自动清理。',
    authAlertTitle: '需要登录 ManageBac：',
    authAlertBody: '检测到当前未登录或会话已过期。请先在浏览器中打开并登录你的 ManageBac，然后再点击「搜索班级」或「开始检查」。',
    statClassesLabel: '班级进度',
    statDaysLabel: '已核对课次',
    statMissingLabel: '发现遗漏',
    statTimeLabel: '已用 / 预计剩余',
    progressReady: '就绪：打开并登录 ManageBac 后，插件会自动拉取你的所有班级。',
    progressLoadedCache: '已加载上次检查结果（{classes} 个班，共 {missing} 条遗漏）。',
    progressStarting: '正在启动 {n} 个后台只读检查标签页...',
    progressPaused: '已暂停 · {info}',
    progressScanning: '正在检查：{info}',
    progressAuthAborted: '检查已中止：请先在浏览器中登录 ManageBac。',
    progressStopped: '已手动停止（已完成 {done} 个班，发现 {missing} 条遗漏）。',
    progressDone: '检查完成！共核对 {classes} 个班，累计 {missing} 条考勤遗漏。',
    progressStopping: '正在停止并清理后台标签页...',
    viewMissing: '遗漏明细',
    viewOverview: '全部班级总览',
    searchResultsPlaceholder: '筛选班级/老师/分组/日期...',
    btnCopyList: '复制遗漏清单',
    btnCopied: '✓ 已复制',
    btnExportCsv: '导出 CSV',
    thGroup: '分组 / 来源',
    thClass: '班级名称',
    thTeacher: '任课老师',
    thMissingDate: '遗漏日期',
    thMissingDetail: '未点名情况',
    thDirectLink: '直达链接',
    thStatus: '状态',
    thCheckedDays: '已查排课日',
    thMissingDays: '遗漏天数',
    thAttendanceHome: '考勤主页',
    emptyNotStarted: '尚未开始检查',
    emptyNoMatchMissing: '没有匹配的遗漏记录',
    emptyAllComplete: '🎉 当前范围内没有发现遗漏考勤！',
    emptyNoMatchClass: '没有匹配的班级',
    openDayLink: '打开当天考勤 ↗',
    openClassLink: '进入考勤 ↗',
    statusOk: '✓ 完整无遗漏',
    statusMissing: '⚠ 遗漏 {n} 天',
    statusEmpty: '该时段无排课',
    statusAuth: '未登录 ManageBac',
    statusStopped: '已手动停止',
    statusFailed: '检查失败',
    dayUnit: '{n} 天',
    wholeUnmarked: '整节未点名 ({missing}/{total})',
    partialUnmarked: '部分未点名 ({missing}/{total})',
    periodMissed: '{label}: {missing}/{total} 未点',
    homeroomTaken: ' · 当日有 Homeroom 考勤',
    noOpenMB: '未检测到已打开的 ManageBac 标签页。请打开并登录 ManageBac，插件将自动拉取班级。',
    fetchingMB: '已识别 {origin}，正在搜索{scope}班级列表...',
    scopeTextMy: '你的',
    scopeTextAll: '全校',
    fetchingPage: '正在读取第 {page} / {maxPage} 页（已找到 {count} 个班）...',
    fetchedDone: '已找到 {count} 个班级（来源：{origin}），请在下方勾选需要检查的班级。',
    waitingLogin: '已检测到 {origin}，等待你在 ManageBac 页面完成登录…',
    loginRequiredMsg: '未登录 ManageBac，请先登录后再点「搜索班级」。',
    fetchErrorMsg: '获取班级失败：{err}',
    alertInvalidDate: '请设置正确的起止日期（开始日期不能晚于结束日期）。',
    alertNoClass: '请先选择至少一个班级。',
    alertCopyFailed: '复制失败，请使用「导出 CSV」。',
    csvHeaders: ['分组/来源', '班级名称', '任课老师', '班级ID', '遗漏日期', '星期', '未点名情况', '节次明细', '直达链接'],
    csvAllCompleteGroup: '全部完整',
    csvAllCompleteClass: '共核对 {n} 个班',
    csvAllCompleteNote: '无遗漏考勤',
    copyHeader: 'ManageBac 考勤遗漏清单（{start} 至 {end}，共 {n} 条）',
    footerCredit: '由 Easy & Fun Mandarin 制作 · 免费开源',
    footerCoffee: '☕ 请作者喝杯咖啡',
    footerGithub: 'GitHub 开源主页',
    weekdays: ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  },
  en: {
    appTitle: 'ManageBac Attendance Checker',
    appSubtitle: 'Auto-detects your ManageBac classes, checks missing attendance (ANC), and records direct links',
    safetyBadge: '🔒 Strictly Read-Only · 100% Local · No Data Uploaded',
    langSwitchLabel: '中文',
    step1Title: '1. Select Classes to Check',
    selectedCount: '{n} selected',
    tabAutoMB: 'Auto-Detect MB',
    tabBookmarks: 'Bookmarks',
    tabManual: 'Paste URLs',
    mbOriginPlaceholder: 'Auto-detected when ManageBac is open',
    btnSearchClasses: 'Load Classes',
    scopeMy: 'My Classes',
    scopeAll: 'All Classes',
    btnSelectAll: '✓ Select All ({n})',
    btnSelectFiltered: '✓ Select Filtered ({n})',
    btnSelectAllSimple: '✓ Select All',
    btnDeselectAll: '✕ Deselect All',
    progOther: 'Other',
    filterClassesPlaceholder: 'Filter classes (e.g. Grade 9 / Chinese / Math)...',
    detectingMB: 'Looking for an open ManageBac tab…',
    emptyMyClasses: 'Open and sign in to ManageBac in another Chrome tab — this extension will automatically detect your school and list your classes.',
    noMatchedFilter: 'No classes match the current filter',
    btnRefreshBookmarks: '↻ Refresh Bookmarks',
    scanningBookmarks: 'Scanning Chrome bookmarks...',
    noBookmarkClasses: 'No ManageBac class links found in your Chrome bookmarks.<br>Use "Auto-Detect MB" to load your classes directly.',
    bookmarkReadError: 'Failed to read bookmarks: {err}',
    classesCountBadge: '{n} classes',
    previewShow: 'Preview classes ▾',
    previewHide: 'Hide classes ▴',
    manualLabel: 'Paste one ManageBac class URL per line',
    manualInfo: 'Automatically extracts class IDs and removes duplicates.',
    manualParsedCount: 'Recognized {n} valid ManageBac class URL(s).',
    step2Title: '2. Date Range & Scan Settings',
    startDateLabel: 'Start Date',
    endDateLabel: 'End Date',
    concurrencyLabel: 'Background Worker Tabs (auto-closed after scan)',
    conc2: '2 tabs (Gentlest · safest against rate limits)',
    conc3: '3 tabs (Recommended · stable)',
    conc4: '4 tabs (Faster)',
    conc5: '5 tabs (Fastest · auto-retries on 429)',
    teacherMapSummary: '▸ Custom Teacher Mapping (Optional · {status})',
    teacherMapUnset: 'Not set',
    teacherMapLoaded: '{n} loaded',
    teacherMapPlaceholder: 'Copy & paste 2 columns (Class + Teacher) from Excel / Google Sheets:\nG9 Phase 5B\tMr. Zhang\nG8 Phase 3A\tMs. Li',
    teacherMapHelp: 'Stored locally in your browser only. Matches missed dates to each class teacher.',
    btnStartScan: 'Start Scan',
    btnStartScanCount: 'Start Scan ({n} classes)',
    btnPause: 'Pause',
    btnResume: 'Resume',
    btnStop: 'Stop',
    btnRecheckMissing: '↻ Recheck {n} Class(es) with Missing Attendance',
    btnRetryFailed: '↻ Retry {n} Failed Class(es)',
    footnote: 'Note: A few inactive background tabs will open during scanning to read live attendance status and will close automatically when finished.',
    authAlertTitle: 'ManageBac Sign-In Required:',
    authAlertBody: 'You are not signed in or your session expired. Please sign in to ManageBac in Chrome, then click "Load Classes" or "Start Scan".',
    statClassesLabel: 'Classes Checked',
    statDaysLabel: 'Sessions Audited',
    statMissingLabel: 'Missing Found',
    statTimeLabel: 'Elapsed / ETA',
    progressReady: 'Ready: Open and sign in to ManageBac to auto-load your classes.',
    progressLoadedCache: 'Loaded previous results ({classes} classes, {missing} missing entries).',
    progressStarting: 'Starting {n} read-only background worker tab(s)...',
    progressPaused: 'Paused · {info}',
    progressScanning: 'Scanning: {info}',
    progressAuthAborted: 'Scan paused: Please sign in to ManageBac first.',
    progressStopped: 'Stopped ({done} classes checked, {missing} missing found).',
    progressDone: 'Scan complete! Checked {classes} class(es), found {missing} missing attendance entry(ies).',
    progressStopping: 'Stopping and closing background tabs...',
    viewMissing: 'Missing Attendance',
    viewOverview: 'All Classes Overview',
    searchResultsPlaceholder: 'Filter class / teacher / group / date...',
    btnCopyList: 'Copy List',
    btnCopied: '✓ Copied',
    btnExportCsv: 'Export CSV',
    thGroup: 'Group / Source',
    thClass: 'Class Name',
    thTeacher: 'Teacher',
    thMissingDate: 'Missed Date',
    thMissingDetail: 'Missing Details',
    thDirectLink: 'Direct Link',
    thStatus: 'Status',
    thCheckedDays: 'Scheduled Days',
    thMissingDays: 'Missed Days',
    thAttendanceHome: 'Attendance Page',
    emptyNotStarted: 'No scan run yet',
    emptyNoMatchMissing: 'No matching missing records',
    emptyAllComplete: '🎉 No missing attendance found in this date range!',
    emptyNoMatchClass: 'No matching classes',
    openDayLink: 'Open Day ↗',
    openClassLink: 'Open Class ↗',
    statusOk: '✓ Complete',
    statusMissing: '⚠ {n} Missed',
    statusEmpty: 'No scheduled classes',
    statusAuth: 'Sign-in required',
    statusStopped: 'Stopped',
    statusFailed: 'Failed',
    dayUnit: '{n} d',
    wholeUnmarked: 'Entire class unmarked ({missing}/{total})',
    partialUnmarked: 'Partially unmarked ({missing}/{total})',
    periodMissed: '{label}: {missing}/{total} unmarked',
    homeroomTaken: ' · Homeroom taken',
    noOpenMB: 'No open ManageBac tab detected. Open and sign in to ManageBac to auto-load your classes.',
    fetchingMB: 'Detected {origin}, loading {scope} classes...',
    scopeTextMy: 'your',
    scopeTextAll: 'all school',
    fetchingPage: 'Loading page {page} / {maxPage} ({count} classes found)...',
    fetchedDone: 'Found {count} class(es) from {origin}. Select classes below to audit.',
    waitingLogin: 'Detected {origin} — waiting for you to sign in…',
    loginRequiredMsg: 'Not signed in to ManageBac. Please sign in and click "Load Classes".',
    fetchErrorMsg: 'Failed to load classes: {err}',
    alertInvalidDate: 'Please select a valid date range (start date cannot be after end date).',
    alertNoClass: 'Please select at least one class.',
    alertCopyFailed: 'Copy failed. Please use "Export CSV" instead.',
    csvHeaders: ['Group/Source', 'Class Name', 'Teacher', 'Class ID', 'Missed Date', 'Weekday', 'Missing Summary', 'Period Details', 'Direct Link'],
    csvAllCompleteGroup: 'All Complete',
    csvAllCompleteClass: '{n} classes checked',
    csvAllCompleteNote: 'No missing attendance',
    copyHeader: 'ManageBac Missing Attendance Report ({start} to {end}, {n} entries)',
    footerCredit: 'Made by Easy & Fun Mandarin · Free & Open Source',
    footerCoffee: '☕ Buy Me a Coffee',
    footerGithub: 'GitHub',
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  }
};

function detectSystemLanguage() {
  let uiLang = '';
  try {
    if (typeof chrome !== 'undefined' && chrome.i18n && typeof chrome.i18n.getUILanguage === 'function') {
      uiLang = chrome.i18n.getUILanguage() || '';
    }
  } catch (_) {}
  if (!uiLang && typeof navigator !== 'undefined') {
    uiLang = navigator.language || '';
  }
  return /^zh/i.test(uiLang) ? 'zh' : 'en';
}

let currentLang = detectSystemLanguage();

function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'zh';
}

function getLang() {
  return currentLang;
}

function t(key, vars = {}) {
  const dict = I18N[currentLang] || I18N.zh;
  let val = dict[key];
  if (Array.isArray(val)) return val;
  if (typeof val !== 'string') return key;
  return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

function formatWeekdayLocalized(ymd) {
  if (!ymd) return '';
  const [y, m, d] = ymd.split('-').map(Number);
  const dayIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const names = (I18N[currentLang] || I18N.zh).weekdays;
  return names[dayIdx] || '';
}

function applyStaticI18n() {
  document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
  document.title = t('appTitle');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key));
  });
}
