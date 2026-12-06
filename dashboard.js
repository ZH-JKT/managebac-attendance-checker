// Dashboard UI Controller for ManageBac Attendance Checker (Bilingual Public Edition)

const STORAGE_KEY = 'mb_attendance_checker_state_v2';

const state = {
  sourceMode: 'myclasses', // 'myclasses' | 'bookmarks' | 'manual'
  bookmarkFolders: [],
  selectedFolderIds: new Set(),
  myClasses: [],
  selectedMyClassKeys: new Set(),
  myClassesFilter: '',
  programmeFilter: { MYP: true, DP: true, OTHER: true },
  isFetchingClasses: false,
  autoFetchedOrigin: '',
  manualClasses: [],
  teacherMapCount: 0,
  isScanning: false,
  control: { paused: false, stopped: false },
  scanStartTime: 0,
  timerInterval: null,
  results: [],
  activeView: 'missing',
  searchQuery: ''
};

const els = {
  langSelect: document.getElementById('langSelect'),
  selectedCountBadge: document.getElementById('selectedCountBadge'),
  sourceTabs: document.querySelectorAll('.tab-btn'),
  sourcePanes: document.querySelectorAll('.source-pane'),
  bookmarkFolderList: document.getElementById('bookmarkFolderList'),
  btnRefreshBookmarks: document.getElementById('btnRefreshBookmarks'),
  btnSelectAllFolders: document.getElementById('btnSelectAllFolders'),
  btnClearFolders: document.getElementById('btnClearFolders'),
  mbOriginInput: document.getElementById('mbOriginInput'),
  mbScopeSelect: document.getElementById('mbScopeSelect'),
  btnFetchMyClasses: document.getElementById('btnFetchMyClasses'),
  btnSelectVisibleClasses: document.getElementById('btnSelectVisibleClasses'),
  btnClearMyClasses: document.getElementById('btnClearMyClasses'),
  chkProgMYP: document.getElementById('chkProgMYP'),
  chkProgDP: document.getElementById('chkProgDP'),
  chkProgOTHER: document.getElementById('chkProgOTHER'),
  countProgMYP: document.getElementById('countProgMYP'),
  countProgDP: document.getElementById('countProgDP'),
  countProgOTHER: document.getElementById('countProgOTHER'),
  filterMyClassesInput: document.getElementById('filterMyClassesInput'),
  myClassesStatus: document.getElementById('myClassesStatus'),
  myClassesList: document.getElementById('myClassesList'),
  manualUrlsInput: document.getElementById('manualUrlsInput'),
  manualParseInfo: document.getElementById('manualParseInfo'),
  startDateInput: document.getElementById('startDateInput'),
  endDateInput: document.getElementById('endDateInput'),
  concurrencySelect: document.getElementById('concurrencySelect'),
  teacherMapSummary: document.getElementById('teacherMapSummary'),
  teacherMapInput: document.getElementById('teacherMapInput'),
  btnStartScan: document.getElementById('btnStartScan'),
  btnPauseScan: document.getElementById('btnPauseScan'),
  btnStopScan: document.getElementById('btnStopScan'),
  btnRecheckMissing: document.getElementById('btnRecheckMissing'),
  btnRetryFailed: document.getElementById('btnRetryFailed'),
  authAlert: document.getElementById('authAlert'),
  statClasses: document.getElementById('statClasses'),
  statDays: document.getElementById('statDays'),
  statMissing: document.getElementById('statMissing'),
  statTime: document.getElementById('statTime'),
  progressBar: document.getElementById('progressBar'),
  progressText: document.getElementById('progressText'),
  viewTabs: document.querySelectorAll('.view-tab'),
  resultsViews: document.querySelectorAll('.results-view'),
  missingTabCount: document.getElementById('missingTabCount'),
  overviewTabCount: document.getElementById('overviewTabCount'),
  searchResultsInput: document.getElementById('searchResultsInput'),
  btnCopyList: document.getElementById('btnCopyList'),
  btnExportCsv: document.getElementById('btnExportCsv'),
  missingTableBody: document.getElementById('missingTableBody'),
  overviewTableBody: document.getElementById('overviewTableBody')
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatMMSS(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '--:--';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function setDefaultDateRangeIfEmpty() {
  if (!els.endDateInput.value) {
    els.endDateInput.value = formatDateYMD(new Date());
  }
  if (!els.startDateInput.value) {
    const start = new Date();
    start.setDate(start.getDate() - 30);
    els.startDateInput.value = formatDateYMD(start);
  }
}

function updateTeacherMapSummary() {
  const statusText =
    state.teacherMapCount > 0
      ? t('teacherMapLoaded', { n: state.teacherMapCount })
      : t('teacherMapUnset');
  els.teacherMapSummary.textContent = t('teacherMapSummary', { status: statusText });
}

function applyTeacherMapText() {
  state.teacherMapCount = setCustomTeacherMapFromText(els.teacherMapInput.value);
  updateTeacherMapSummary();
  renderResults();
}

function populateLanguageSelect() {
  els.langSelect.innerHTML = '';
  for (const lang of SUPPORTED_LANGUAGES) {
    const opt = document.createElement('option');
    opt.value = lang.code;
    opt.textContent = `🌐 ${lang.label}`;
    els.langSelect.appendChild(opt);
  }
  els.langSelect.value = getLang();
}

function refreshLanguageUI() {
  applyStaticI18n();
  els.langSelect.value = getLang();
  updateTeacherMapSummary();
  updateSelectedCount();
  renderMyClassesList();
  renderBookmarkFolders();
  parseManualUrls();
  renderResults();
  if (!state.isScanning && state.results.length === 0) {
    els.progressText.textContent = t('progressReady');
  }
}

async function savePersistedState() {
  try {
    await chrome.storage.local.set({
      [STORAGE_KEY]: {
        lang: getLang(),
        sourceMode: state.sourceMode,
        selectedFolderIds: Array.from(state.selectedFolderIds),
        mbOrigin: els.mbOriginInput.value.trim(),
        mbScope: els.mbScopeSelect.value,
        startDate: els.startDateInput.value,
        endDate: els.endDateInput.value,
        concurrency: els.concurrencySelect.value,
        manualUrls: els.manualUrlsInput.value,
        teacherMapText: els.teacherMapInput.value,
        results: state.results
      }
    });
  } catch (_) {}
}

async function loadPersistedState() {
  try {
    const data = await chrome.storage.local.get(STORAGE_KEY);
    const saved = data[STORAGE_KEY];
    const targetLang = saved && saved.lang ? saved.lang : detectSystemLanguage();
    await loadLanguage(targetLang);
    populateLanguageSelect();
    applyStaticI18n();

    if (!saved) {
      updateTeacherMapSummary();
      setDefaultDateRangeIfEmpty();
      return;
    }

    if (saved.sourceMode) switchSourceTab(saved.sourceMode, false);
    if (Array.isArray(saved.selectedFolderIds)) {
      state.selectedFolderIds = new Set(saved.selectedFolderIds);
    }
    if (saved.mbOrigin) els.mbOriginInput.value = saved.mbOrigin;
    if (saved.mbScope) els.mbScopeSelect.value = saved.mbScope;
    if (saved.startDate) els.startDateInput.value = saved.startDate;
    if (saved.endDate) els.endDateInput.value = saved.endDate;
    if (saved.concurrency) els.concurrencySelect.value = saved.concurrency;
    if (saved.manualUrls) {
      els.manualUrlsInput.value = saved.manualUrls;
      parseManualUrls();
    }
    if (saved.teacherMapText) {
      els.teacherMapInput.value = saved.teacherMapText;
      applyTeacherMapText();
    } else {
      updateTeacherMapSummary();
    }
    if (Array.isArray(saved.results) && saved.results.length > 0) {
      state.results = saved.results;
      renderResults();
      const totalDays = state.results.reduce((s, r) => s + (r.checkedDays || 0), 0);
      const totalMissing = state.results.reduce((s, r) => s + (r.missingDays?.length || 0), 0);
      els.statClasses.textContent = `${state.results.length} / ${state.results.length}`;
      els.statDays.textContent = String(totalDays);
      els.statMissing.textContent = String(totalMissing);
      els.progressText.textContent = t('progressLoadedCache', {
        classes: state.results.length,
        missing: totalMissing
      });
    }
  } catch (_) {
    applyStaticI18n();
    updateTeacherMapSummary();
  }
  setDefaultDateRangeIfEmpty();
}

function switchSourceTab(mode, persist = true) {
  state.sourceMode = mode;
  els.sourceTabs.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.source === mode);
  });
  els.sourcePanes.forEach((pane) => {
    pane.classList.toggle('active', pane.id === `source-${mode}`);
  });
  updateSelectedCount();
  if (persist) savePersistedState();
}

function getSelectedClasses() {
  const dedup = new Map();

  if (state.sourceMode === 'bookmarks') {
    for (const folder of state.bookmarkFolders) {
      if (!state.selectedFolderIds.has(folder.id)) continue;
      for (const cls of folder.classes) {
        if (!dedup.has(cls.key)) dedup.set(cls.key, cls);
      }
    }
  } else if (state.sourceMode === 'myclasses') {
    for (const cls of state.myClasses) {
      if (state.selectedMyClassKeys.has(cls.key) && !dedup.has(cls.key)) {
        dedup.set(cls.key, cls);
      }
    }
  } else if (state.sourceMode === 'manual') {
    for (const cls of state.manualClasses) {
      if (!dedup.has(cls.key)) dedup.set(cls.key, cls);
    }
  }

  return Array.from(dedup.values());
}

function updateSelectedCount() {
  const list = getSelectedClasses();
  els.selectedCountBadge.textContent = t('selectedCount', { n: list.length });
  if (!state.isScanning) {
    els.btnStartScan.textContent =
      list.length > 0 ? t('btnStartScanCount', { n: list.length }) : t('btnStartScan');
    els.btnStartScan.disabled = list.length === 0;
  }
}

function matchesClassFuzzy(classItem, rawQuery) {
  const q = rawQuery.trim();
  if (!q) return true;

  const name = (classItem.name || '').replace(/\s+/g, ' ').trim();
  const nameLower = name.toLowerCase();
  const prog = (classItem.programme || 'OTHER').toLowerCase();
  const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);

  return tokens.every((tok) => {
    // Smart grade token: "7".."12", "g9", "grade9", or CJK grade suffix (\u5e74\u7ea7)
    const gradeMatch = tok.match(/^(?:g|grade)?(\d{1,2})(?:\u5e74\u7ea7)?$/i);
    if (gradeMatch) {
      const g = parseInt(gradeMatch[1], 10);
      if (g >= 1 && g <= 13) {
        const gradeRegex = new RegExp(
          `(?:grade\\s*${g}|\\bg\\s*${g}\\b|\\(\\s*${g}\\s*\\)|\\byear\\s*${g}\\b|${g}\\u5e74\\u7ea7)`,
          'i'
        );
        if (gradeRegex.test(name)) return true;
        // Fallback: standalone number in class name (never match classId)
        return new RegExp(`(?<!\\d)${g}(?!\\d)`).test(name);
      }
    }
    // Full class ID search (4+ digits)
    if (/^\d{4,}$/.test(tok)) {
      return String(classItem.classId || '').includes(tok) || nameLower.includes(tok);
    }
    // General fuzzy substring match in class name or programme
    return nameLower.includes(tok) || prog.includes(tok);
  });
}

function getFilteredMyClasses() {
  const anyProgChecked =
    state.programmeFilter.MYP || state.programmeFilter.DP || state.programmeFilter.OTHER;
  return state.myClasses.filter((c) => {
    const prog = c.programme || 'OTHER';
    // When user unchecks all 3 programme boxes (to clear selection), still allow searching/browsing all classes
    if (anyProgChecked && !state.programmeFilter[prog]) return false;
    return matchesClassFuzzy(c, state.myClassesFilter);
  });
}

function updateProgrammeCounts() {
  let myp = 0;
  let dp = 0;
  let other = 0;
  for (const c of state.myClasses) {
    if (c.programme === 'MYP') myp++;
    else if (c.programme === 'DP') dp++;
    else other++;
  }
  els.countProgMYP.textContent = String(myp);
  els.countProgDP.textContent = String(dp);
  els.countProgOTHER.textContent = String(other);
}

function renderMyClassesList() {
  updateProgrammeCounts();
  const anyProgChecked =
    state.programmeFilter.MYP || state.programmeFilter.DP || state.programmeFilter.OTHER;
  const hasFilter =
    state.myClassesFilter.trim().length > 0 ||
    (anyProgChecked && (!state.programmeFilter.MYP || !state.programmeFilter.DP || !state.programmeFilter.OTHER));
  const filtered = getFilteredMyClasses();
  els.btnSelectVisibleClasses.textContent = hasFilter
    ? t('btnSelectFiltered', { n: filtered.length })
    : t('btnSelectAll', { n: state.myClasses.length });
  els.btnSelectVisibleClasses.disabled = filtered.length === 0;
  els.btnClearMyClasses.disabled = state.selectedMyClassKeys.size === 0;

  if (state.myClasses.length === 0) {
    els.myClassesList.innerHTML = `<div class="empty-hint">${escapeHtml(t('emptyMyClasses'))}</div>`;
    return;
  }
  if (filtered.length === 0) {
    els.myClassesList.innerHTML = `<div class="empty-hint">${escapeHtml(t('noMatchedFilter'))}</div>`;
    return;
  }

  els.myClassesList.innerHTML = '';
  for (const cls of filtered) {
    const checked = state.selectedMyClassKeys.has(cls.key);
    const prog = cls.programme || 'OTHER';
    const progLabel = prog === 'OTHER' ? t('progOther') : prog;
    const label = document.createElement('label');
    label.className = 'class-check-item';
    label.innerHTML = `
      <input type="checkbox" ${checked ? 'checked' : ''}>
      <span>${escapeHtml(cls.name)}</span>
      <span class="prog-badge prog-badge-${escapeHtml(prog)}">${escapeHtml(progLabel)}</span>
    `;
    const cb = label.querySelector('input');
    cb.addEventListener('change', () => {
      if (cb.checked) state.selectedMyClassKeys.add(cls.key);
      else state.selectedMyClassKeys.delete(cls.key);
      els.btnClearMyClasses.disabled = state.selectedMyClassKeys.size === 0;
      updateSelectedCount();
    });
    els.myClassesList.appendChild(label);
  }
}

async function syncClassesFromManageBac(originOverride = '', isAuto = false) {
  if (state.isFetchingClasses) return;
  let origin = (originOverride || els.mbOriginInput.value || '').trim();
  if (!origin) {
    origin = await detectOpenManageBacOrigin();
    if (origin) {
      els.mbOriginInput.value = origin;
    }
  }
  if (!origin) {
    els.myClassesStatus.textContent = t('noOpenMB');
    return;
  }

  const scope = els.mbScopeSelect.value || 'my';
  state.isFetchingClasses = true;
  els.btnFetchMyClasses.disabled = true;
  els.authAlert.style.display = 'none';
  els.myClassesStatus.textContent = t('fetchingMB', {
    origin,
    scope: scope === 'all' ? t('scopeTextAll') : t('scopeTextMy')
  });

  try {
    const classes = await fetchMyClassesFromManageBac(origin, scope, (p) => {
      els.myClassesStatus.textContent = t('fetchingPage', {
        page: p.page,
        maxPage: p.maxPage,
        count: p.count
      });
    });
    state.myClasses = classes;
    state.autoFetchedOrigin = origin;
    if (scope === 'my' && classes.length <= 50) {
      state.selectedMyClassKeys = new Set(
        classes
          .filter((c) => state.programmeFilter[c.programme || 'OTHER'])
          .map((c) => c.key)
      );
    } else {
      state.selectedMyClassKeys = new Set();
    }
    els.myClassesStatus.textContent = t('fetchedDone', { count: classes.length, origin });
    renderMyClassesList();
    updateSelectedCount();
    savePersistedState();
  } catch (err) {
    if (err.message === 'AUTH_REQUIRED') {
      els.authAlert.style.display = 'block';
      els.myClassesStatus.textContent = isAuto
        ? t('waitingLogin', { origin })
        : t('loginRequiredMsg');
    } else {
      els.myClassesStatus.textContent = t('fetchErrorMsg', { err: err.message });
    }
  } finally {
    state.isFetchingClasses = false;
    els.btnFetchMyClasses.disabled = false;
  }
}

function setupManageBacTabWatcher() {
  chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
    if (state.isScanning || state.isFetchingClasses) return;
    if (changeInfo.status !== 'complete' || !tab?.url) return;
    if (!/^https:\/\/[^/]+\.managebac\.(?:com|cn)\//i.test(tab.url)) return;
    try {
      const u = new URL(tab.url);
      if (u.pathname.includes('/login') || u.pathname.includes('/sign_in')) return;
      if (state.myClasses.length === 0 || state.autoFetchedOrigin !== u.origin) {
        els.mbOriginInput.value = u.origin;
        syncClassesFromManageBac(u.origin, true);
      }
    } catch (_) {}
  });
}

async function refreshBookmarks() {
  els.bookmarkFolderList.innerHTML = `<div class="empty-hint">${escapeHtml(t('scanningBookmarks'))}</div>`;
  try {
    state.bookmarkFolders = await loadManageBacBookmarkFolders();
    if (state.bookmarkFolders.length === 0) {
      els.bookmarkFolderList.innerHTML = `<div class="empty-hint">${t('noBookmarkClasses')}</div>`;
      updateSelectedCount();
      return;
    }

    const validIds = new Set(state.bookmarkFolders.map((f) => f.id));
    for (const id of Array.from(state.selectedFolderIds)) {
      if (!validIds.has(id)) state.selectedFolderIds.delete(id);
    }

    renderBookmarkFolders();
    updateSelectedCount();
  } catch (err) {
    els.bookmarkFolderList.innerHTML = `<div class="empty-hint">${escapeHtml(t('bookmarkReadError', { err: err.message }))}</div>`;
  }
}

function renderBookmarkFolders() {
  if (state.bookmarkFolders.length === 0) {
    els.bookmarkFolderList.innerHTML = `<div class="empty-hint">${t('noBookmarkClasses')}</div>`;
    return;
  }
  els.bookmarkFolderList.innerHTML = '';
  for (const folder of state.bookmarkFolders) {
    const checked = state.selectedFolderIds.has(folder.id);
    const item = document.createElement('div');
    item.className = 'folder-item';

    const previewItems = folder.classes
      .map((c) => `<div title="${escapeHtml(c.name)}">• ${escapeHtml(c.name)}</div>`)
      .join('');

    item.innerHTML = `
      <div class="folder-row">
        <label class="folder-label">
          <input type="checkbox" data-folder-id="${escapeHtml(folder.id)}" ${checked ? 'checked' : ''}>
          <div>
            <div class="folder-name">${escapeHtml(folder.title)}</div>
            <div class="folder-path">${escapeHtml(folder.path)}</div>
          </div>
        </label>
        <span class="folder-count">${escapeHtml(t('classesCountBadge', { n: folder.classes.length }))}</span>
      </div>
      <button type="button" class="folder-preview-toggle">${escapeHtml(t('previewShow'))}</button>
      <div class="folder-preview">${previewItems}</div>
    `;

    const checkbox = item.querySelector('input[type="checkbox"]');
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) state.selectedFolderIds.add(folder.id);
      else state.selectedFolderIds.delete(folder.id);
      updateSelectedCount();
      savePersistedState();
    });

    const toggleBtn = item.querySelector('.folder-preview-toggle');
    const previewDiv = item.querySelector('.folder-preview');
    toggleBtn.addEventListener('click', () => {
      const isOpen = previewDiv.classList.toggle('open');
      toggleBtn.textContent = isOpen ? t('previewHide') : t('previewShow');
    });

    els.bookmarkFolderList.appendChild(item);
  }
}

function parseManualUrls() {
  const lines = els.manualUrlsInput.value.split(/\r?\n/);
  const list = [];
  const seen = new Set();
  for (const line of lines) {
    const parsed = parseManageBacClassUrl(line, '', 'Manual');
    if (parsed && !seen.has(parsed.key)) {
      seen.add(parsed.key);
      list.push(parsed);
    }
  }
  state.manualClasses = list;
  els.manualParseInfo.textContent =
    els.manualUrlsInput.value.trim().length > 0
      ? t('manualParsedCount', { n: list.length })
      : t('manualInfo');
  updateSelectedCount();
}

function formatMissingDetail(day) {
  const total = day.totalMarks;
  const missing = day.missingCount;
  const isWhole = missing === total;
  const mainText = isWhole
    ? t('wholeUnmarked', { missing, total })
    : t('partialUnmarked', { missing, total });

  const periodParts = (day.periods || [])
    .filter((p) => p.anc + p.unmarked > 0)
    .map((p) => t('periodMissed', { label: p.label, missing: p.anc + p.unmarked, total: p.total }));

  const homeroomNote = day.hasHomeroomAttendance ? t('homeroomTaken') : '';
  return {
    mainText,
    subText: (periodParts.join('; ') || '') + homeroomNote
  };
}

function getTeacherForResult(res) {
  const mapped =
    typeof lookupTeacherFromSelfCheck === 'function'
      ? lookupTeacherFromSelfCheck(res.classItem?.name, res.resolvedClassName, res.classItem?.folderPath)
      : '';
  return mapped || res.teacher || '';
}

function getAllMissingRows() {
  const rows = [];
  for (const res of state.results) {
    const teacher = getTeacherForResult(res);
    for (const day of res.missingDays || []) {
      rows.push({
        folderPath: res.classItem.folderPath || '—',
        className: res.resolvedClassName || res.classItem.name,
        teacher,
        classId: res.classItem.classId,
        date: day.date,
        weekday: formatWeekdayLocalized(day.date),
        detail: formatMissingDetail(day),
        day,
        url: day.url
      });
    }
  }
  rows.sort((a, b) => a.folderPath.localeCompare(b.folderPath) || a.className.localeCompare(b.className) || a.date.localeCompare(b.date));
  return rows;
}

function renderResults() {
  const q = state.searchQuery.trim().toLowerCase();
  const missingRows = getAllMissingRows();
  const filteredMissing = q
    ? missingRows.filter((r) =>
        `${r.folderPath} ${r.className} ${r.teacher} ${r.date} ${r.weekday}`.toLowerCase().includes(q)
      )
    : missingRows;

  els.missingTabCount.textContent = String(missingRows.length);
  els.overviewTabCount.textContent = String(state.results.length);

  els.btnCopyList.disabled = missingRows.length === 0;
  els.btnExportCsv.disabled = state.results.length === 0;

  const missingClassesCount = state.results.filter((r) => (r.missingDays?.length || 0) > 0).length;
  els.btnRecheckMissing.style.display = !state.isScanning && missingClassesCount > 0 ? 'inline-flex' : 'none';
  if (missingClassesCount > 0) {
    els.btnRecheckMissing.textContent = t('btnRecheckMissing', { n: missingClassesCount });
  }

  const failedClassesCount = state.results.filter((r) => r.status === 'error' || r.status === 'auth_required').length;
  els.btnRetryFailed.style.display = !state.isScanning && failedClassesCount > 0 ? 'inline-flex' : 'none';
  if (failedClassesCount > 0) {
    els.btnRetryFailed.textContent = t('btnRetryFailed', { n: failedClassesCount });
  }

  if (filteredMissing.length === 0) {
    const emptyMsg =
      state.results.length === 0
        ? t('emptyNotStarted')
        : (q ? t('emptyNoMatchMissing') : t('emptyAllComplete'));
    els.missingTableBody.innerHTML = `<tr><td colspan="6" class="empty-cell">${escapeHtml(emptyMsg)}</td></tr>`;
  } else {
    els.missingTableBody.innerHTML = filteredMissing
      .map(
        (r) => `
      <tr>
        <td>${escapeHtml(r.folderPath)}</td>
        <td><strong>${escapeHtml(r.className)}</strong></td>
        <td style="white-space:nowrap;">${r.teacher ? escapeHtml(r.teacher) : '<span style="color:#94a3b8">—</span>'}</td>
        <td style="white-space:nowrap;">${escapeHtml(r.date)} (${escapeHtml(r.weekday)})</td>
        <td>
          <span class="status-tag status-missing">${escapeHtml(r.detail.mainText)}</span>
          ${r.detail.subText ? `<div class="detail-sub">${escapeHtml(r.detail.subText)}</div>` : ''}
        </td>
        <td>
          <a class="link-btn" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('openDayLink'))}</a>
        </td>
      </tr>
    `
      )
      .join('');
  }

  const filteredOverview = q
    ? state.results.filter((r) =>
        `${r.classItem.folderPath} ${r.resolvedClassName} ${getTeacherForResult(r)} ${r.classItem.classId}`.toLowerCase().includes(q)
      )
    : state.results;

  if (filteredOverview.length === 0) {
    const emptyMsg = state.results.length === 0 ? t('emptyNotStarted') : t('emptyNoMatchClass');
    els.overviewTableBody.innerHTML = `<tr><td colspan="7" class="empty-cell">${escapeHtml(emptyMsg)}</td></tr>`;
  } else {
    els.overviewTableBody.innerHTML = filteredOverview
      .map((r) => {
        const teacher = getTeacherForResult(r);
        let badgeHtml = '';
        if (r.status === 'ok') {
          badgeHtml = `<span class="status-tag status-ok">${escapeHtml(t('statusOk'))}</span>`;
        } else if (r.status === 'missing') {
          badgeHtml = `<span class="status-tag status-missing">${escapeHtml(t('statusMissing', { n: r.missingDays.length }))}</span>`;
        } else if (r.status === 'empty') {
          badgeHtml = `<span class="status-tag status-empty">${escapeHtml(t('statusEmpty'))}</span>`;
        } else if (r.status === 'auth_required') {
          badgeHtml = `<span class="status-tag status-error">${escapeHtml(t('statusAuth'))}</span>`;
        } else if (r.status === 'stopped') {
          badgeHtml = `<span class="status-tag status-empty">${escapeHtml(t('statusStopped'))}</span>`;
        } else {
          badgeHtml = `<span class="status-tag status-error">${escapeHtml(t('statusFailed'))}</span>${
            r.error ? `<div class="detail-sub" style="color:#b91c1c;max-width:260px;white-space:normal;">${escapeHtml(r.error)}</div>` : ''
          }`;
        }

        return `
          <tr>
            <td>${escapeHtml(r.classItem.folderPath)}</td>
            <td><strong>${escapeHtml(r.resolvedClassName)}</strong></td>
            <td style="white-space:nowrap;">${teacher ? escapeHtml(teacher) : '<span style="color:#94a3b8">—</span>'}</td>
            <td>${badgeHtml}</td>
            <td>${escapeHtml(t('dayUnit', { n: r.checkedDays }))}</td>
            <td>${escapeHtml(t('dayUnit', { n: r.missingDays.length }))}</td>
            <td><a class="link-btn" href="${escapeHtml(r.classItem.attendanceBaseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('openClassLink'))}</a></td>
          </tr>
        `;
      })
      .join('');
  }
}

async function startScan(classesToScan, mergeIntoExisting = false) {
  const startDate = els.startDateInput.value;
  const endDate = els.endDateInput.value;
  if (!startDate || !endDate || startDate > endDate) {
    alert(t('alertInvalidDate'));
    return;
  }
  if (!classesToScan || classesToScan.length === 0) {
    alert(t('alertNoClass'));
    return;
  }

  const concurrency = parseInt(els.concurrencySelect.value, 10) || 3;
  state.isScanning = true;
  state.control = { paused: false, stopped: false };
  state.scanStartTime = Date.now();
  if (!mergeIntoExisting) {
    state.results = [];
  } else {
    const retryKeys = new Set(classesToScan.map((c) => c.key));
    state.results = state.results.filter((r) => !retryKeys.has(r.classItem.key));
  }

  els.authAlert.style.display = 'none';
  els.btnStartScan.disabled = true;
  els.btnPauseScan.disabled = false;
  els.btnPauseScan.textContent = t('btnPause');
  els.btnStopScan.disabled = false;
  els.btnRecheckMissing.style.display = 'none';
  els.btnRetryFailed.style.display = 'none';
  els.progressBar.style.width = '2%';
  els.statClasses.textContent = `0 / ${classesToScan.length}`;
  els.statDays.textContent = '0';
  els.statMissing.textContent = '0';
  els.progressText.textContent = t('progressStarting', { n: Math.min(concurrency, classesToScan.length) });
  renderResults();
  savePersistedState();

  let lastCompleted = 0;
  clearInterval(state.timerInterval);
  state.timerInterval = setInterval(() => {
    const elapsedSec = (Date.now() - state.scanStartTime) / 1000;
    let etaSec = NaN;
    if (lastCompleted > 0 && lastCompleted < classesToScan.length) {
      const avgPerClass = elapsedSec / lastCompleted;
      etaSec = avgPerClass * (classesToScan.length - lastCompleted);
    }
    els.statTime.textContent = `${formatMMSS(elapsedSec)} / ${formatMMSS(etaSec)}`;
  }, 500);

  try {
    const summary = await runBatchScan({
      classes: classesToScan,
      startDate,
      endDate,
      concurrency,
      control: state.control,
      onProgress: (p) => {
        lastCompleted = p.completedClasses;
        const pct = Math.max(3, Math.round((p.completedClasses / p.totalClasses) * 100));
        els.progressBar.style.width = `${pct}%`;
        els.statClasses.textContent = `${p.completedClasses} / ${p.totalClasses}`;
        els.statDays.textContent = String(p.totalDaysScanned);
        els.statMissing.textContent = String(p.totalMissingEntries);
        els.progressText.textContent = state.control.paused
          ? t('progressPaused', { info: p.activeInfo })
          : t('progressScanning', { info: p.activeInfo });
      },
      onClassComplete: (res) => {
        state.results.push(res);
        renderResults();
      }
    });

    if (summary.authAborted) {
      els.authAlert.style.display = 'block';
      els.progressText.textContent = t('progressAuthAborted');
    } else if (summary.stopped) {
      els.progressText.textContent = t('progressStopped', {
        done: state.results.length,
        missing: summary.totalMissingEntries
      });
    } else {
      els.progressBar.style.width = '100%';
      const elapsedSec = (Date.now() - state.scanStartTime) / 1000;
      els.statTime.textContent = `${formatMMSS(elapsedSec)} / 00:00`;
      const totalMissingAll = state.results.reduce((s, r) => s + (r.missingDays?.length || 0), 0);
      els.progressText.textContent = t('progressDone', {
        classes: state.results.length,
        missing: totalMissingAll
      });
    }
  } finally {
    clearInterval(state.timerInterval);
    state.isScanning = false;
    els.btnPauseScan.disabled = true;
    els.btnStopScan.disabled = true;
    updateSelectedCount();
    renderResults();
    savePersistedState();
  }
}

function exportCsv() {
  const missingRows = getAllMissingRows();
  const headers = t('csvHeaders');
  const csvLines = [headers.join(',')];

  function csvCell(val) {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  }

  if (missingRows.length > 0) {
    for (const r of missingRows) {
      csvLines.push(
        [
          r.folderPath,
          r.className,
          r.teacher || '',
          r.classId,
          r.date,
          r.weekday,
          r.detail.mainText,
          r.detail.subText,
          r.url
        ]
          .map(csvCell)
          .join(',')
      );
    }
  } else {
    csvLines.push(
      [
        t('csvAllCompleteGroup'),
        t('csvAllCompleteClass', { n: state.results.length }),
        '',
        '',
        '',
        '',
        t('csvAllCompleteNote'),
        '',
        ''
      ]
        .map(csvCell)
        .join(',')
    );
  }

  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ManageBac_Attendance_Missing_${els.startDateInput.value}_to_${els.endDateInput.value}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyMissingList() {
  const rows = getAllMissingRows();
  if (rows.length === 0) return;

  const header = `${t('copyHeader', {
    start: els.startDateInput.value,
    end: els.endDateInput.value,
    n: rows.length
  })}\n`;
  const lines = rows.map((r, idx) => {
    const teacherPart = r.teacher ? ` (${r.teacher})` : '';
    return `${idx + 1}. [${r.folderPath}] ${r.className}${teacherPart} | ${r.date} (${r.weekday}) | ${r.detail.mainText}\n   ${r.url}`;
  });
  const text = header + '\n' + lines.join('\n');

  try {
    await navigator.clipboard.writeText(text);
    const oldText = els.btnCopyList.textContent;
    els.btnCopyList.textContent = t('btnCopied');
    setTimeout(() => {
      els.btnCopyList.textContent = oldText;
    }, 1500);
  } catch (_) {
    alert(t('alertCopyFailed'));
  }
}

// Event Listeners
els.langSelect.addEventListener('change', async () => {
  await loadLanguage(els.langSelect.value);
  refreshLanguageUI();
  savePersistedState();
});

els.sourceTabs.forEach((btn) => {
  btn.addEventListener('click', () => switchSourceTab(btn.dataset.source));
});

els.viewTabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.activeView = btn.dataset.view;
    els.viewTabs.forEach((tBtn) => tBtn.classList.toggle('active', tBtn.dataset.view === state.activeView));
    els.resultsViews.forEach((v) => v.classList.toggle('active', v.id === `view-${state.activeView}`));
  });
});

els.btnFetchMyClasses.addEventListener('click', () => syncClassesFromManageBac('', false));
els.mbScopeSelect.addEventListener('change', () => {
  savePersistedState();
  if (els.mbOriginInput.value.trim()) syncClassesFromManageBac('', false);
});

els.filterMyClassesInput.addEventListener('input', () => {
  state.myClassesFilter = els.filterMyClassesInput.value;
  renderMyClassesList();
});

function onProgrammeFilterChange(changedProg, isChecked) {
  state.programmeFilter[changedProg] = isChecked;

  // Checking a programme selects all its classes; unchecking deselects them
  for (const cls of state.myClasses) {
    const prog = cls.programme || 'OTHER';
    if (prog !== changedProg) continue;
    if (isChecked) {
      state.selectedMyClassKeys.add(cls.key);
    } else {
      state.selectedMyClassKeys.delete(cls.key);
    }
  }

  renderMyClassesList();
  updateSelectedCount();
}

els.chkProgMYP.addEventListener('change', () => onProgrammeFilterChange('MYP', els.chkProgMYP.checked));
els.chkProgDP.addEventListener('change', () => onProgrammeFilterChange('DP', els.chkProgDP.checked));
els.chkProgOTHER.addEventListener('change', () => onProgrammeFilterChange('OTHER', els.chkProgOTHER.checked));

els.btnSelectVisibleClasses.addEventListener('click', () => {
  for (const cls of getFilteredMyClasses()) {
    state.selectedMyClassKeys.add(cls.key);
  }
  renderMyClassesList();
  updateSelectedCount();
});

els.btnClearMyClasses.addEventListener('click', () => {
  const anyProgChecked =
    state.programmeFilter.MYP || state.programmeFilter.DP || state.programmeFilter.OTHER;
  const hasFilter =
    state.myClassesFilter.trim().length > 0 ||
    (anyProgChecked && (!state.programmeFilter.MYP || !state.programmeFilter.DP || !state.programmeFilter.OTHER));
  if (hasFilter) {
    for (const cls of getFilteredMyClasses()) {
      state.selectedMyClassKeys.delete(cls.key);
    }
  } else {
    state.selectedMyClassKeys.clear();
  }
  renderMyClassesList();
  updateSelectedCount();
});

els.btnRefreshBookmarks.addEventListener('click', refreshBookmarks);

els.btnSelectAllFolders.addEventListener('click', () => {
  state.bookmarkFolders.forEach((f) => state.selectedFolderIds.add(f.id));
  renderBookmarkFolders();
  updateSelectedCount();
  savePersistedState();
});

els.btnClearFolders.addEventListener('click', () => {
  state.selectedFolderIds.clear();
  renderBookmarkFolders();
  updateSelectedCount();
  savePersistedState();
});

els.manualUrlsInput.addEventListener('input', () => {
  parseManualUrls();
  savePersistedState();
});

els.teacherMapInput.addEventListener('input', () => {
  applyTeacherMapText();
  savePersistedState();
});

els.startDateInput.addEventListener('change', savePersistedState);
els.endDateInput.addEventListener('change', savePersistedState);
els.concurrencySelect.addEventListener('change', savePersistedState);

els.btnStartScan.addEventListener('click', () => startScan(getSelectedClasses(), false));

els.btnRecheckMissing.addEventListener('click', () => {
  const missingClasses = state.results
    .filter((r) => (r.missingDays?.length || 0) > 0)
    .map((r) => r.classItem);
  if (missingClasses.length > 0) startScan(missingClasses, true);
});

els.btnRetryFailed.addEventListener('click', () => {
  const failedClasses = state.results
    .filter((r) => r.status === 'error' || r.status === 'auth_required')
    .map((r) => r.classItem);
  if (failedClasses.length > 0) startScan(failedClasses, true);
});

els.btnPauseScan.addEventListener('click', () => {
  state.control.paused = !state.control.paused;
  els.btnPauseScan.textContent = state.control.paused ? t('btnResume') : t('btnPause');
});

els.btnStopScan.addEventListener('click', () => {
  state.control.stopped = true;
  state.control.paused = false;
  els.btnStopScan.disabled = true;
  els.btnPauseScan.disabled = true;
  els.progressText.textContent = t('progressStopping');
});

els.searchResultsInput.addEventListener('input', () => {
  state.searchQuery = els.searchResultsInput.value;
  renderResults();
});

els.btnExportCsv.addEventListener('click', exportCsv);
els.btnCopyList.addEventListener('click', copyMissingList);

// Initialize
(async function init() {
  await loadPersistedState();
  setupManageBacTabWatcher();
  await refreshBookmarks();
  await syncClassesFromManageBac('', true);
})();
