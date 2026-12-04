# Privacy Policy

**ManageBac Attendance Checker**

Last updated: 2026-12-04

## 1. Local-Only Processing
- This extension runs **100% locally** inside your Chrome browser.
- It **never** collects, transmits, uploads, shares, or sells any ManageBac data, student data, teacher names, bookmarks, or attendance records to any external server or third party.
- All network requests are strictly **read-only (`GET`)** to your own school's ManageBac domain (`*.managebac.com` or `*.managebac.cn`) using your existing signed-in browser session.

## 2. Permissions Used
- **`host_permissions` (`https://*.managebac.com/*`, `https://*.managebac.cn/*`)**: Required to fetch your class list and read attendance status pages on your school's ManageBac subdomain.
- **`tabs`**: Detects an open ManageBac tab to identify your school subdomain automatically, and opens/closes temporary inactive background tabs during a scan so ManageBac's client-side attendance UI can render before read-only inspection.
- **`scripting`**: Injects a strictly read-only DOM inspection function into temporary ManageBac attendance tabs when you click "Start Scan". It never modifies page content, clicks Save, or submits forms.
- **`bookmarks`**: Optional — only used if you choose the "Bookmarks" import tab to load ManageBac class links from your Chrome bookmark folders.
- **`storage`**: Stores your local preferences (language, date range, optional custom teacher mapping, and last scan summary) in `chrome.storage.local`.

## 3. Data Deletion
Uninstalling the extension or clearing extension storage in Chrome immediately removes all locally stored preferences and cached scan results.

## 4. Contact
For questions or support, please open an issue on [GitHub](https://github.com/ZH-JKT/managebac-attendance-checker/issues) or email `info@easyfunmandarin.com`.
