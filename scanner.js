// Strictly READ-ONLY ManageBac Attendance Scanner Engine.
// Never sends POST/PUT/PATCH/DELETE requests and never clicks any save/mark buttons.

const CLASS_URL_REGEX = /^(https:\/\/[^/]+\.managebac\.(?:com|cn))\/(?:(?:teacher|admin|student)\/)?classes\/(\d+)/i;

function parseManageBacClassUrl(rawUrl, fallbackName = '', folderPath = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  const match = trimmed.match(CLASS_URL_REGEX);
  if (!match) return null;
  const origin = match[1];
  const classId = match[2];
  return {
    key: `${origin}#${classId}`,
    origin,
    classId,
    name: fallbackName || `Class ${classId}`,
    folderPath: folderPath || 'Ungrouped',
    attendanceBaseUrl: `${origin}/teacher/classes/${classId}/attendance/marks`
  };
}

function formatDateYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDaysYMD(ymd, deltaDays) {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function diffDaysYMD(a, b) {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  const ta = Date.UTC(ay, am - 1, ad);
  const tb = Date.UTC(by, bm - 1, bd);
  return Math.round((ta - tb) / 86400000);
}

function getWeekdayEn(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day];
}

function isDateInAllowedRanges(ymd, allowedRanges) {
  if (!Array.isArray(allowedRanges) || allowedRanges.length === 0) return true;
  return allowedRanges.some((rangeStr) => {
    const [start, end] = String(rangeStr).split('/');
    if (!start || !end) return false;
    return ymd >= start && ymd <= end;
  });
}

// 1. Scan Chrome Bookmarks for ManageBac class links grouped by folder.
async function loadManageBacBookmarkFolders() {
  const tree = await chrome.bookmarks.getTree();
  const folders = [];

  function walk(node, pathParts) {
    if (!node.children) return;
    const currentPath = node.title ? [...pathParts, node.title] : pathParts;
    const pathLabel = currentPath.join(' / ') || 'Bookmarks Root';

    const directClasses = [];
    const seenInFolder = new Set();

    for (const child of node.children) {
      if (child.url) {
        const parsed = parseManageBacClassUrl(child.url, child.title, pathLabel);
        if (parsed && !seenInFolder.has(parsed.key)) {
          seenInFolder.add(parsed.key);
          directClasses.push(parsed);
        }
      } else if (child.children) {
        walk(child, currentPath);
      }
    }

    if (directClasses.length > 0) {
      folders.push({
        id: node.id,
        title: node.title || 'Untitled Folder',
        path: pathLabel,
        classes: directClasses
      });
    }
  }

  for (const root of tree) {
    walk(root, []);
  }
  return folders;
}

// 1b. Auto-detect any open ManageBac tab in the user's Chrome browser.
async function detectOpenManageBacOrigin() {
  try {
    const tabs = await chrome.tabs.query({
      url: ['https://*.managebac.com/*', 'https://*.managebac.cn/*']
    });
    for (const tab of tabs) {
      if (!tab.url) continue;
      try {
        const u = new URL(tab.url);
        if (u.pathname.includes('/login') || u.pathname.includes('/sign_in')) continue;
        return u.origin;
      } catch (_) {
        // ignore invalid URL
      }
    }
    // Fallback: return origin even if currently on login page so user sees detected domain
    for (const tab of tabs) {
      if (!tab.url) continue;
      try {
        return new URL(tab.url).origin;
      } catch (_) {}
    }
  } catch (_) {}
  return '';
}

function detectProgramme(className, tileText = '') {
  const combined = `${className || ''} ${tileText || ''}`;
  if (/\bIB\s*MYP\b|\bMYP\b|Middle Years/i.test(combined)) return 'MYP';
  if (/\bIB\s*DP\b|\bDP\b|IB Diploma|\bDiploma\b/i.test(combined)) return 'DP';
  if (/\b(HL|SL)\b/i.test(className || '') && /\b(Grade\s*1[12]|G1[12])\b/i.test(combined)) return 'DP';
  if (/\bPhase\s*[1-6]\b/i.test(className || '') && /\b(Grade\s*[6-9]|Grade\s*10|G[6-9]|G10)\b/i.test(combined)) return 'MYP';
  return 'OTHER';
}

// 2. Fetch classes directly from ManageBac (read-only GET).
// scope: 'my' (/teacher/classes/my) or 'all' (/teacher/classes/all)
async function fetchMyClassesFromManageBac(origin, scope = 'my', onPageProgress = null) {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const basePath = scope === 'all' ? '/teacher/classes/all' : '/teacher/classes/my';
  const groupLabel = scope === 'all' ? 'All Classes' : 'My Classes';
  const results = [];
  const seen = new Set();

  async function fetchPage(pageNum) {
    const resp = await fetch(`${cleanOrigin}${basePath}?page=${pageNum}`, {
      method: 'GET',
      credentials: 'include'
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} failed to load class list`);
    }
    const finalUrl = resp.url || '';
    if (finalUrl.includes('/login') || finalUrl.includes('/sign_in')) {
      throw new Error('AUTH_REQUIRED');
    }
    const html = await resp.text();
    // Strip <script> tags and inline on* event handlers from ManageBac HTML
    // so DOMParser never triggers MV3 CSP warnings in chrome://extensions
    const sanitizedHtml = html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    const doc = new DOMParser().parseFromString(sanitizedHtml, 'text/html');

    const links = doc.querySelectorAll('a.f-tile__title-link[href*="/teacher/classes/"]');
    for (const a of links) {
      const href = a.getAttribute('href') || '';
      const fullUrl = href.startsWith('http') ? href : `${cleanOrigin}${href}`;
      const name = (a.textContent || '').replace(/\s+/g, ' ').trim();
      const parsed = parseManageBacClassUrl(fullUrl, name, groupLabel);
      if (parsed && !seen.has(parsed.key)) {
        const tile = a.closest('.f-tile') || a.parentElement?.parentElement;
        const tileText = tile ? (tile.textContent || '').replace(/\s+/g, ' ') : '';
        parsed.programme = detectProgramme(name, tileText);
        seen.add(parsed.key);
        results.push(parsed);
      }
    }

    let maxPage = pageNum;
    const pageLinks = doc.querySelectorAll('nav[aria-label="Pagination"] a[href*="page="]');
    for (const pl of pageLinks) {
      const m = (pl.getAttribute('href') || '').match(/[?&]page=(\d+)/);
      if (m) {
        const p = parseInt(m[1], 10);
        if (p > maxPage) maxPage = p;
      }
    }
    if (onPageProgress) {
      onPageProgress({ page: pageNum, maxPage, count: results.length });
    }
    return maxPage;
  }

  const maxPage = await fetchPage(1);
  const cap = Math.min(maxPage, 40);
  for (let p = 2; p <= cap; p++) {
    await fetchPage(p);
  }
  return results;
}

// 2b. Resolve teacher from optional local custom teacher mapping (never from ManageBac multi-teacher list).
function resolveTeacherForClass(classItem, resolvedClassName) {
  if (typeof lookupTeacherFromSelfCheck === 'function') {
    return lookupTeacherFromSelfCheck(classItem?.name, resolvedClassName, classItem?.folderPath);
  }
  return '';
}

// 3. Strictly READ-ONLY DOM extractor injected into a background ManageBac tab.
// IMPORTANT: Must be self-contained (no outer closures) for chrome.scripting.executeScript.
async function extractAttendanceFromLiveDOM() {
  const href = window.location.href;
  const pathname = window.location.pathname || '';

  if (pathname.includes('/login') || pathname.includes('/sign_in') || document.querySelector('form[action*="sign_in"], input[name="password"]')) {
    return { ok: false, errorCode: 'AUTH_REQUIRED', url: href };
  }

  // Wait up to 3500ms for client-side hydration of .attendance-bar buttons when student rows exist.
  const startWait = Date.now();
  while (Date.now() - startWait < 3500) {
    const hasStudentRows = document.querySelectorAll('tr[data-student]').length > 0;
    const hasBars = document.querySelectorAll('.attendance-bar button[data-status]').length > 0;
    const hasDateInput = !!document.querySelector('#attendance_date');
    if (hasDateInput && (!hasStudentRows || hasBars)) {
      break;
    }
    await new Promise((r) => setTimeout(r, 80));
  }

  const dateInput = document.querySelector('#attendance_date');
  if (!dateInput) {
    const title = (document.title || '').trim();
    const bodyText = (document.body?.innerText || '').replace(/\s+/g, ' ').trim();
    const lower = `${title} ${bodyText}`.toLowerCase();

    if (lower.includes('429') || lower.includes('too many requests') || lower.includes('rate limit') || lower.includes('retry later')) {
      return {
        ok: false,
        errorCode: 'RATE_LIMITED',
        message: 'ManageBac rate limit (HTTP 429), retrying automatically',
        url: href
      };
    }

    if (lower.includes('404') || lower.includes('page not found') || lower.includes("doesn't exist")) {
      return {
        ok: false,
        errorCode: 'NOT_FOUND',
        message: 'Page not found (404). Please verify this class link is valid.',
        url: href
      };
    }

    if (lower.includes('403') || lower.includes('access denied') || lower.includes('not authorized') || lower.includes('permission')) {
      return {
        ok: false,
        errorCode: 'FORBIDDEN',
        message: 'Access denied to this class attendance page (403)',
        url: href
      };
    }

    return {
      ok: false,
      errorCode: 'NO_ATTENDANCE_PAGE',
      message: `Attendance control not found (title: ${title || 'none'}; snippet: ${bodyText.slice(0, 80)})`,
      url: href
    };
  }

  const actualDate =
    dateInput.getAttribute('data-start-date') ||
    (new URLSearchParams(window.location.search).get('date')) ||
    '';

  let allowedRanges = [];
  try {
    const rawRanges = dateInput.getAttribute('data-allowed-ranges');
    if (rawRanges) allowedRanges = JSON.parse(rawRanges);
  } catch (_) {
    allowedRanges = [];
  }

  function extractDateFromLink(selector) {
    const el = document.querySelector(selector);
    if (!el) return null;
    const h = el.getAttribute('href') || '';
    const m = h.match(/date=(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : null;
  }

  const prevDate = extractDateFromLink('a[data-bs-title="Previous Day"]');
  const nextDate = extractDateFromLink('a[data-bs-title="Next Day"]');

  // Extract class name from heading or page header
  let className = '';
  const headingCandidates = [
    'h1.page-title',
    '.f-page-header__title',
    'header h1',
    'h1',
    '.breadcrumb-item a[href*="/teacher/classes/"]'
  ];
  for (const sel of headingCandidates) {
    const el = document.querySelector(sel);
    if (el && el.textContent && el.textContent.trim().length > 1) {
      const txt = el.textContent.replace(/\s+/g, ' ').trim();
      if (txt !== 'Attendance') {
        className = txt;
        break;
      }
    }
  }

  // Parse period panes (.tab-pane) or whole document if single period without tabs
  const tabPanes = Array.from(document.querySelectorAll('.tab-pane')).filter((pane) =>
    pane.querySelector('tbody tr[data-student], .attendance-bar')
  );
  const containers = tabPanes.length > 0 ? tabPanes : [document];

  let totalMarks = 0;
  let ancCount = 0;
  let unmarkedCount = 0;
  let markedCount = 0;
  let hasHomeroomAttendance = false;
  const periods = [];

  for (let idx = 0; idx < containers.length; idx++) {
    const container = containers[idx];
    let periodLabel = `Period ${idx + 1}`;

    if (container !== document && container.id) {
      const tabBtn = document.querySelector(`[data-bs-target="#${CSS.escape(container.id)}"]`);
      if (tabBtn) {
        const li = tabBtn.closest('li[data-bs-title]');
        periodLabel = (li?.getAttribute('data-bs-title') || tabBtn.textContent || periodLabel)
          .replace(/\s+/g, ' ')
          .trim();
      }
    } else {
      const tbody = container.querySelector('tbody[data-period]');
      if (tbody && tbody.getAttribute('data-period')) {
        periodLabel = `Period ${tbody.getAttribute('data-period')}`;
      }
    }

    const rows = Array.from(container.querySelectorAll('tbody tr[data-student]'));
    let pTotal = 0;
    let pAnc = 0;
    let pUnmarked = 0;
    let pMarked = 0;

    if (rows.length > 0) {
      for (const row of rows) {
        // Check homeroom indicator (for context only)
        if (!hasHomeroomAttendance) {
          const firstTd = row.querySelector('td');
          if (firstTd && firstTd.textContent && firstTd.textContent.includes('Homeroom Teacher:') && firstTd.querySelector('span.label')) {
            hasHomeroomAttendance = true;
          }
        }

        const bar = row.querySelector('.attendance-bar');
        pTotal++;
        if (!bar) {
          pUnmarked++;
          continue;
        }
        const activeBtn = bar.querySelector('button[aria-pressed="true"], button.active');
        if (!activeBtn) {
          pUnmarked++;
        } else {
          const status = activeBtn.getAttribute('data-status');
          if (status === '1') {
            pAnc++;
          } else {
            pMarked++;
          }
        }
      }
    } else {
      // Fallback: count .attendance-bar directly
      const bars = Array.from(container.querySelectorAll('.attendance-bar'));
      for (const bar of bars) {
        pTotal++;
        const activeBtn = bar.querySelector('button[aria-pressed="true"], button.active');
        if (!activeBtn) {
          pUnmarked++;
        } else if (activeBtn.getAttribute('data-status') === '1') {
          pAnc++;
        } else {
          pMarked++;
        }
      }
    }

    totalMarks += pTotal;
    ancCount += pAnc;
    unmarkedCount += pUnmarked;
    markedCount += pMarked;

    periods.push({
      label: periodLabel,
      total: pTotal,
      anc: pAnc,
      unmarked: pUnmarked,
      marked: pMarked
    });
  }

  return {
    ok: true,
    className,
    actualDate,
    prevDate,
    nextDate,
    allowedRanges,
    totalMarks,
    ancCount,
    unmarkedCount,
    missingCount: ancCount + unmarkedCount,
    markedCount,
    hasHomeroomAttendance,
    periods,
    url: `${window.location.origin}${window.location.pathname}?date=${actualDate}`
  };
}

// 4. Navigate a background worker tab and wait for load completion (with race-condition guard & timeout).
function navigateTabAndWait(tabId, url, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let sawLoading = false;
    const expectedOrigin = new URL(url).origin;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        chrome.tabs.onUpdated.removeListener(onUpdated);
        reject(new Error(`Page load timed out (${Math.round(timeoutMs / 1000)}s)`));
      }
    }, timeoutMs);

    function finish(err) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      chrome.tabs.onUpdated.removeListener(onUpdated);
      if (err) reject(err);
      else resolve();
    }

    function onUpdated(updatedTabId, changeInfo, tab) {
      if (updatedTabId !== tabId) return;
      const currentUrl = (tab && tab.url) || changeInfo.url || '';

      if (changeInfo.status === 'loading') {
        sawLoading = true;
        return;
      }

      if (changeInfo.status === 'complete') {
        // Ignore stale about:blank complete events from newly created tabs
        if (!currentUrl || currentUrl === 'about:blank') return;
        if (currentUrl.startsWith('chrome-error://')) {
          finish(new Error('Network error or page unreachable'));
          return;
        }
        // Only resolve once we've seen loading OR the tab is on the ManageBac origin
        if (sawLoading || currentUrl.startsWith(expectedOrigin)) {
          finish(null);
        }
      }
    }

    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.update(tabId, { url }).catch((err) => {
      finish(err);
    });
  });
}

async function inspectDateInTab(tabId, attendanceBaseUrl, targetDate, maxRetries = 3) {
  const url = `${attendanceBaseUrl}?date=${targetDate}`;
  let lastErr = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await navigateTabAndWait(tabId, url);
      const execResults = await chrome.scripting.executeScript({
        target: { tabId },
        func: extractAttendanceFromLiveDOM
      });
      const res = execResults && execResults[0] && execResults[0].result;
      if (!res) {
        throw new Error('Empty script result');
      }
      // Automatic exponential backoff if ManageBac returns HTTP 429 Rate Limit
      if (!res.ok && res.errorCode === 'RATE_LIMITED' && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 4000 * (attempt + 1)));
        continue;
      }
      // Gentle pacing to avoid triggering ManageBac 429 rate limiting across 40+ classes
      await new Promise((r) => setTimeout(r, 220));
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      }
    }
  }
  throw lastErr || new Error('Failed to read attendance page');
}

// 5. Scan a single class across [startDate, endDate] using a reusable background tab.
async function scanSingleClass({
  classItem,
  startDate,
  endDate,
  tabId,
  control,
  onDayScanned
}) {
  const visited = new Set();
  const missingDays = [];
  let checkedDays = 0;
  let resolvedClassName = classItem.name;

  async function waitIfPaused() {
    while (control.paused && !control.stopped) {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  async function fetchDay(dateStr) {
    await waitIfPaused();
    if (control.stopped) return null;
    return await inspectDateInTab(tabId, classItem.attendanceBaseUrl, dateStr);
  }

  function recordIfInRange(dayData) {
    if (!dayData || !dayData.ok || !dayData.actualDate) return;
    if (dayData.className && (!resolvedClassName || resolvedClassName.startsWith('Class '))) {
      resolvedClassName = dayData.className;
    }
    const d = dayData.actualDate;
    if (visited.has(d)) return;
    visited.add(d);

    if (d >= startDate && d <= endDate) {
      checkedDays++;
      const isMissing = dayData.totalMarks > 0 && dayData.missingCount > 0;
      if (isMissing) {
        missingDays.push({
          date: d,
          weekday: getWeekdayEn(d),
          totalMarks: dayData.totalMarks,
          ancCount: dayData.ancCount,
          unmarkedCount: dayData.unmarkedCount,
          missingCount: dayData.missingCount,
          markedCount: dayData.markedCount,
          hasHomeroomAttendance: dayData.hasHomeroomAttendance,
          periods: dayData.periods,
          url: dayData.url || `${classItem.attendanceBaseUrl}?date=${d}`
        });
      }
      if (onDayScanned) {
        onDayScanned({
          classItem,
          resolvedClassName,
          date: d,
          isMissing,
          dayData
        });
      }
    }
  }

  // Step A: Find an anchor scheduled date inside [startDate, endDate]
  let current = await fetchDay(endDate);
  if (!current) {
    return {
      status: 'stopped',
      classItem,
      resolvedClassName,
      teacher: resolveTeacherForClass(classItem, resolvedClassName),
      checkedDays,
      missingDays
    };
  }
  if (!current.ok) {
    return {
      status: current.errorCode === 'AUTH_REQUIRED' ? 'auth_required' : 'error',
      error: current.message || current.errorCode,
      classItem,
      resolvedClassName,
      teacher: resolveTeacherForClass(classItem, resolvedClassName),
      checkedDays,
      missingDays
    };
  }

  // Handle ManageBac date-snapping when endDate is a non-class day or holiday
  if (current.actualDate > endDate) {
    const gap = diffDaysYMD(current.actualDate, endDate);
    if (gap <= 10 && current.prevDate) {
      // Just a few days ahead — step backwards via Previous Day
      let hops = 0;
      while (current && current.ok && current.actualDate > endDate && current.prevDate && hops < 12) {
        current = await fetchDay(current.prevDate);
        hops++;
      }
    } else {
      // Snapped far ahead (e.g. end of year) — probe backwards day by day from endDate
      const allowedRanges = current.allowedRanges || [];
      let probe = addDaysYMD(endDate, -1);
      let attempts = 0;
      let found = null;
      while (probe >= startDate && attempts < 14) {
        if (isDateInAllowedRanges(probe, allowedRanges)) {
          const candidate = await fetchDay(probe);
          attempts++;
          if (!candidate || !candidate.ok) break;
          if (candidate.actualDate <= endDate) {
            found = candidate;
            break;
          }
          // If candidate snapped to something close after endDate, walk prevDate once
          if (diffDaysYMD(candidate.actualDate, endDate) <= 10 && candidate.prevDate) {
            found = await fetchDay(candidate.prevDate);
            break;
          }
        }
        probe = addDaysYMD(probe, -1);
      }
      if (found && found.ok) {
        current = found;
      }
    }
  }

  if (!current || !current.ok) {
    return {
      status: control.stopped ? 'stopped' : 'error',
      error: current?.message || 'Could not locate a valid scheduled class date',
      classItem,
      resolvedClassName,
      teacher: resolveTeacherForClass(classItem, resolvedClassName),
      checkedDays,
      missingDays
    };
  }

  // If still snapped past endDate (e.g. entire selected range is a school break), return empty immediately
  if (current.actualDate > endDate) {
    return {
      status: 'empty',
      classItem,
      resolvedClassName,
      teacher: resolveTeacherForClass(classItem, resolvedClassName),
      checkedDays: 0,
      missingDays: []
    };
  }

  // If anchor landed before startDate, check if nextDate enters [startDate, endDate]
  if (current.actualDate < startDate) {
    let forwardSteps = 0;
    while (current && current.ok && current.nextDate && current.nextDate <= endDate && forwardSteps < 150) {
      current = await fetchDay(current.nextDate);
      forwardSteps++;
      if (!current || !current.ok) break;
      recordIfInRange(current);
    }
  } else {
    // Normal backward walk via Previous Day
    recordIfInRange(current);
    let steps = 0;
    while (current && current.ok && current.prevDate && current.prevDate >= startDate && steps < 150) {
      if (visited.has(current.prevDate)) break;
      current = await fetchDay(current.prevDate);
      steps++;
      if (!current || !current.ok) break;
      recordIfInRange(current);
    }
  }

  missingDays.sort((a, b) => a.date.localeCompare(b.date));

  return {
    status: control.stopped ? 'stopped' : (missingDays.length > 0 ? 'missing' : (checkedDays > 0 ? 'ok' : 'empty')),
    classItem,
    resolvedClassName,
    teacher: resolveTeacherForClass(classItem, resolvedClassName),
    checkedDays,
    missingDays
  };
}

// 6. Run batch scan across N classes using a pool of reusable background tabs.
async function runBatchScan({
  classes,
  startDate,
  endDate,
  concurrency = 4,
  control,
  onProgress,
  onClassComplete
}) {
  const workerCount = Math.max(1, Math.min(concurrency, classes.length, 6));
  const workerTabs = [];
  const results = [];
  let nextIndex = 0;
  let totalDaysScanned = 0;
  let totalMissingEntries = 0;
  let authAborted = false;

  try {
    // Create inactive background worker tabs
    for (let i = 0; i < workerCount; i++) {
      const tab = await chrome.tabs.create({ url: 'about:blank', active: false });
      workerTabs.push(tab.id);
    }

    async function workerLoop(tabId) {
      while (!control.stopped && !authAborted) {
        while (control.paused && !control.stopped) {
          await new Promise((r) => setTimeout(r, 200));
        }
        if (control.stopped || authAborted) break;

        const idx = nextIndex++;
        if (idx >= classes.length) break;
        const classItem = classes[idx];

        let res;
        try {
          res = await scanSingleClass({
            classItem,
            startDate,
            endDate,
            tabId,
            control,
            onDayScanned: ({ resolvedClassName, date, isMissing }) => {
              totalDaysScanned++;
              if (isMissing) totalMissingEntries++;
              if (onProgress) {
                onProgress({
                  completedClasses: results.length,
                  totalClasses: classes.length,
                  totalDaysScanned,
                  totalMissingEntries,
                  activeInfo: `${resolvedClassName} (${date})`
                });
              }
            }
          });
        } catch (err) {
          res = {
            status: 'error',
            error: err?.message || String(err),
            classItem,
            resolvedClassName: classItem.name,
            teacher: resolveTeacherForClass(classItem, classItem.name),
            checkedDays: 0,
            missingDays: []
          };
        }

        if (res.status === 'auth_required') {
          authAborted = true;
        }

        results.push(res);
        if (onClassComplete) onClassComplete(res);
        if (onProgress) {
          onProgress({
            completedClasses: results.length,
            totalClasses: classes.length,
            totalDaysScanned,
            totalMissingEntries,
            activeInfo: `Done: ${res.resolvedClassName}`
          });
        }
      }
    }

    await Promise.all(workerTabs.map((tabId) => workerLoop(tabId)));
  } finally {
    // Always close all background worker tabs cleanly
    for (const tabId of workerTabs) {
      try {
        await chrome.tabs.remove(tabId);
      } catch (_) {
        // Ignore if user manually closed the tab
      }
    }
  }

  return {
    results,
    authAborted,
    stopped: control.stopped,
    totalDaysScanned,
    totalMissingEntries
  };
}
