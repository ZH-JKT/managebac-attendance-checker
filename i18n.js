// 20-language auto-adapting i18n loader for ManageBac Attendance Checker.
// Automatically detects Chrome/OS UI language, falls back to English for unlisted languages.

const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية', rtl: true },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'pt', label: 'Português' },
  { code: 'ru', label: 'Русский' },
  { code: 'ja', label: '日本語' },
  { code: 'de', label: 'Deutsch' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'ko', label: '한국어' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'it', label: 'Italiano' },
  { code: 'th', label: 'ไทย' },
  { code: 'pl', label: 'Polski' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'ms', label: 'Bahasa Melayu' }
];

const SUPPORTED_CODE_SET = new Set(SUPPORTED_LANGUAGES.map((l) => l.code));
const localeCache = {};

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
  const primary = String(uiLang).toLowerCase().split(/[-_]/)[0];
  if (primary === 'zh') return 'zh';
  if (SUPPORTED_CODE_SET.has(primary)) return primary;
  return 'en';
}

let currentLang = detectSystemLanguage();
let activeDict = {};
let fallbackDict = {};

async function fetchLocaleJson(code) {
  if (localeCache[code]) return localeCache[code];
  const url =
    typeof chrome !== 'undefined' && chrome.runtime && typeof chrome.runtime.getURL === 'function'
      ? chrome.runtime.getURL(`locales/${code}.json`)
      : `locales/${code}.json`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Failed to load locale ${code}`);
  const data = await resp.json();
  localeCache[code] = data;
  return data;
}

async function loadLanguage(langCode) {
  const normalized = SUPPORTED_CODE_SET.has(langCode) ? langCode : 'en';
  try {
    fallbackDict = await fetchLocaleJson('en');
  } catch (_) {}
  try {
    activeDict = normalized === 'en' ? fallbackDict : await fetchLocaleJson(normalized);
    currentLang = normalized;
  } catch (_) {
    activeDict = fallbackDict;
    currentLang = 'en';
  }
}

function getLang() {
  return currentLang;
}

function t(key, vars = {}) {
  let val = activeDict[key] !== undefined ? activeDict[key] : fallbackDict[key];
  if (Array.isArray(val)) return val;
  if (typeof val !== 'string') return key;
  return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));
}

function formatWeekdayLocalized(ymd) {
  if (!ymd) return '';
  const [y, m, d] = ymd.split('-').map(Number);
  const dayIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const names = t('weekdays');
  return Array.isArray(names) ? (names[dayIdx] || '') : '';
}

function applyStaticI18n() {
  const meta = SUPPORTED_LANGUAGES.find((l) => l.code === currentLang);
  document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : currentLang;
  document.documentElement.dir = meta && meta.rtl ? 'rtl' : 'ltr';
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
