// Generic, privacy-safe Teacher Mapping helper.
// No school or teacher names are hardcoded. Users may optionally paste
// "Class<Tab>Teacher" or "Class,Teacher" lines from Excel / Google Sheets,
// stored locally in chrome.storage.local.

let customTeacherMap = new Map(); // normalized key -> teacher name
let customTeacherExact = new Map(); // lowercase trimmed class name -> teacher name

function normalizeClassCode(rawText) {
  if (!rawText) return null;
  const text = String(rawText).replace(/\s+/g, ' ').trim();

  // Pattern 1: "G9-5B", "G9 5B", "G9 Phase 5B", "G9 Phase 5 B"
  let m = text.match(/G\s*(\d{1,2})\s*(?:[-–—_]|\s*Phase\s*|\s+)(\d)\s*([A-Z])\b/i);
  if (m) {
    return `G${m[1]}-${m[2]}${m[3].toUpperCase()}`;
  }

  // Pattern 2: ManageBac full name "Phase 5 (Grade 9) B"
  m = text.match(/Phase\s*(\d)\s*\(\s*Grade\s*(\d{1,2})\s*\)\s*[-–—]?\s*([A-Z])\b/i);
  if (m) {
    return `G${m[2]}-${m[1]}${m[3].toUpperCase()}`;
  }

  // Pattern 3: DP HL/SL e.g. "G11 B HL 1", "G12-SL3"
  m = text.match(/(?:G|Grade)\s*(11|12)\b.*?\b(HL|SL)\s*[-–—]?\s*(\d)\b/i);
  if (m) {
    return `G${m[1]}-${m[2].toUpperCase()}${m[3]}`;
  }

  // Pattern 4: HSK e.g. "G11 HSK", "Grade 12 HSK"
  m = text.match(/(?:G|Grade)\s*(11|12)\b.*?\bHSK\b/i);
  if (m) {
    return `G${m[1]}-HSK`;
  }

  return null;
}

function setCustomTeacherMapFromText(rawText) {
  customTeacherMap = new Map();
  customTeacherExact = new Map();
  if (!rawText || typeof rawText !== 'string') return 0;

  let count = 0;
  const lines = rawText.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    // Support Tab (copied from Google Sheets / Excel), comma, or pipe
    let parts = trimmed.split('\t');
    if (parts.length < 2) parts = trimmed.split(',');
    if (parts.length < 2) parts = trimmed.split('|');
    if (parts.length < 2) continue;

    const classLabel = parts[0].trim();
    const teacherName = parts[1].trim();
    if (!classLabel || !teacherName) continue;
    // Skip header rows (English or CJK "Class" / "Teacher")
    if (/^(class|\u73ed\u7ea7)/i.test(classLabel) && /^(teacher|\u6559\u5e08|\u8001\u5e08)/i.test(teacherName)) continue;

    customTeacherExact.set(classLabel.toLowerCase(), teacherName);
    const code = normalizeClassCode(classLabel);
    if (code) {
      customTeacherMap.set(code, teacherName);
    }
    count++;
  }
  return count;
}

function lookupTeacherFromSelfCheck(...nameCandidates) {
  for (const candidate of nameCandidates) {
    if (!candidate) continue;
    const lower = String(candidate).replace(/\s+/g, ' ').trim().toLowerCase();
    if (customTeacherExact.has(lower)) {
      return customTeacherExact.get(lower);
    }
    const code = normalizeClassCode(candidate);
    if (code && customTeacherMap.has(code)) {
      return customTeacherMap.get(code);
    }
  }
  return '';
}
