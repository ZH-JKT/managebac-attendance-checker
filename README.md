# ManageBac Attendance Checker

A strictly **read-only**, privacy-first Chrome extension for IB teachers, homeroom leads, and department coordinators to batch-check missing attendance (`ANC` / Attendance Not Checked) across ManageBac classes and export direct links to every missed date.

---

## Features

- **Auto-Detect ManageBac Classes**: Open and sign in to your school's ManageBac (`*.managebac.com` / `*.managebac.cn`), and the extension automatically detects your school domain and loads your classes (`My Classes` or `All Classes`).
- **Smart Filtering**: Filter by IB programme (**MYP** / **DP** / **Other**), search by grade number (e.g., type `9` for all Grade 9 classes) or multiple keywords, and select/deselect with one click.
- **Bookmarks & Manual URL Import**: Also supports importing classes from Chrome bookmark folders or pasting ManageBac class URLs directly.
- **Automatic Schedule & Multi-Period Support**: Follows ManageBac's own attendance calendar (`Previous Day`), automatically skipping weekends, non-class days, and school breaks, and checks every period pane on multi-period days.
- **Direct Links & Export**: Generates a clean table of every missed date with direct ManageBac links, one-click **Copy List**, UTF-8 **Export CSV** (Excel-ready), and one-click **Recheck Missing** / **Retry Failed** classes.
- **Optional Local Teacher Mapping**: Paste two columns (`Class<Tab>Teacher`) from Excel or Google Sheets to match missed dates to each assigned teacher (stored locally in your browser only).
- **20-Language Auto-Adaptation**: Automatically adapts to your Chrome/OS language across the top 20 most spoken languages worldwide (with English as default fallback and a built-in language switcher).
- **Strictly Read-Only & 100% Local**: Never clicks Save or modifies any attendance mark. Zero external servers, zero tracking, zero data collection.

---

## Installation

### Option 1: Chrome Web Store (Coming Soon)
Submitted for review on the Chrome Web Store for one-click installation and automatic updates.

### Option 2: Manual Install from GitHub Releases
1. Download the latest `managebac-attendance-checker-v*.zip` from [Releases](https://github.com/ZH-JKT/managebac-attendance-checker/releases) and unzip it.
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** (top-left) and select the unzipped folder.
5. Pin **ManageBac Attendance Checker** to your Chrome toolbar.

---

## How to Use

1. Click the **ManageBac Attendance Checker** icon in your Chrome toolbar to open the dashboard.
2. Open and sign in to your school's **ManageBac** in another Chrome tab (if not already open).
3. The extension automatically detects your ManageBac domain and lists your classes. Filter by programme or grade and check the classes you want to audit.
4. Set your **Start Date** and **End Date**, then click **Start Scan**.
5. Click **Open Day ↗** on any missed date to jump straight to that day in ManageBac, or click **Copy List** / **Export CSV**.

---

## Support

If this extension saved you time during end-of-term reporting, you can support ongoing maintenance on Ko-fi:

👉 https://ko-fi.com/hzjkt

## Privacy

100% local execution in your Chrome browser. Zero backend servers, zero tracking, zero data collection. See [PRIVACY.md](PRIVACY.md) for details.

## Disclaimer

This is an independent, community-built productivity tool and is not officially affiliated with ManageBac or Faria Education Group.

## License

MIT License — see [LICENSE](LICENSE).
