# Chrome Web Store Submission Copy & Checklist

Use the ready-to-paste text below when submitting `dist/managebac-attendance-checker-v1.1.0.zip` in the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## 1. Store Listing

- **Name**: `ManageBac Attendance Checker`
- **Support / Contact Email**: `info@easyfunmandarin.com`
- **Category**: `Productivity` (or `Education` / `Workflow & Planning`)
- **Language**: English (with built-in Chinese / English UI switch)

### Short Description (≤ 132 chars)
> Strictly read-only tool for IB teachers to batch-check missing ManageBac attendance (ANC) across classes and export direct links.

### Detailed Description
> **ManageBac Attendance Checker** helps IB teachers, homeroom leads, and department coordinators quickly audit missing attendance (`ANC` / Attendance Not Checked) across multiple ManageBac classes—especially during busy end-of-term reporting periods.
>
> **Key Features**
> - **Auto-Detect ManageBac Classes**: Open and sign in to your school's ManageBac (`*.managebac.com` / `*.managebac.cn`), and the extension automatically lists your classes (`My Classes` or `All Classes`).
> - **Smart Filtering**: Filter by IB programme (`MYP` / `DP` / `Other`), grade number (e.g., type `9` for all Grade 9 classes), or multi-keyword search, with one-click Select All / Deselect All.
> - **Strictly Read-Only**: Never clicks Save or modifies any attendance mark.
> - **Automatic Schedule & Multi-Period Support**: Follows ManageBac's own attendance calendar (`Previous Day`), automatically skipping weekends, non-class days, and school breaks, and checks every period pane on multi-period days.
> - **Direct Links & CSV Export**: Generates a clean list of every missed date with direct ManageBac links, one-click Copy List, UTF-8 CSV export (Excel-ready), and one-click Recheck Missing / Retry Failed classes.
> - **20-Language Auto-Adaptation**: Automatically adapts to your Chrome/OS language across the top 20 most spoken languages worldwide, with English as default fallback.
> - **100% Local & Private**: Runs entirely in your browser. Zero external servers, zero tracking, zero data collection.
>
> **Note**: This is an independent, community-built productivity tool and is not officially affiliated with ManageBac or Faria Education Group.

---

## 2. Privacy Practices

### Single Purpose Description
> Batch-audit missing attendance (`ANC` / unmarked sessions) across a teacher's ManageBac classes in read-only mode and generate direct links to missed dates.

### Permission Justifications

- **`host_permissions` (`https://*.managebac.com/*`, `https://*.managebac.cn/*`)**:
  > Required to fetch the user's class list and read attendance status pages on their school's ManageBac subdomain using their existing signed-in browser session. No other domains are accessed.

- **`tabs`**:
  > Used to detect whether the user has an open ManageBac tab (to identify their school subdomain automatically) and to open/close temporary inactive background tabs during a scan so ManageBac's client-side attendance UI can render before read-only inspection.

- **`scripting`**:
  > Used solely to inject a strictly read-only DOM inspection function into temporary ManageBac attendance tabs when the user clicks "Start Scan", reading only the rendered attendance status counts and date navigation links. It never modifies page content or submits forms.

- **`bookmarks`**:
  > Optional convenience feature: only used if the user selects the "Bookmarks" import tab to load ManageBac class links from their existing Chrome bookmark folders.

- **`storage`**:
  > Used solely to persist the user's local preferences (language, date range, optional custom teacher mapping, and last scan summary) in `chrome.storage.local`.

- **Remote Code**: Select **No, I am not using Remote code**.
- **Data Usage Certification**: Check all boxes confirming you do **not** collect or transmit any user data (100% local processing).
- **Privacy Policy URL**: Paste the raw/web URL of your GitHub `PRIVACY.md` file (e.g. `https://github.com/<your-username>/managebac-attendance-checker/blob/main/PRIVACY.md`).

---

## 3. Screenshots Needed (1280×800 PNG)
Take 2–3 screenshots of `dashboard.html` (use a demo or blur student/school names if needed):
1. Main dashboard showing class selection (`MYP / DP` filter + fuzzy grade search).
2. Scan results showing the Missing Attendance table with direct links and Export CSV button.
3. English UI view (showing the bilingual toggle).
