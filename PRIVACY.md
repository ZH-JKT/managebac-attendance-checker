# Privacy Policy / 隐私政策

**ManageBac Attendance Checker (ManageBac 考勤遗漏检查器)**

Last updated: 2026-12-04

## 1. Local-Only Processing / 仅在本地浏览器运行
- This extension runs **100% locally** inside your Chrome browser.
- It **never** sends, uploads, shares, or sells any ManageBac data, student data, teacher names, bookmarks, or attendance records to any external server or third party.
- All requests are strictly **read-only (`GET`)** to your own school's ManageBac domain (`*.managebac.com` or `*.managebac.cn`) using your existing browser login session.

## 2. Permissions Used / 权限说明
- **`tabs`**: Detects your currently open ManageBac tab to identify your school domain automatically, and opens/closes temporary inactive background tabs during a scan to read rendered attendance status.
- **`scripting`**: Injects a strictly read-only DOM reader into ManageBac attendance pages when you click "Start Scan". It never clicks save buttons or modifies attendance records.
- **`bookmarks`**: Optional — only reads Chrome bookmark folders containing ManageBac class URLs if you choose the "Chrome 书签" import tab.
- **`storage`**: Saves your preferences (date range, optional custom teacher mapping, and last scan report) locally in `chrome.storage.local`.

## 3. Data Deletion / 数据清除
Uninstalling the extension or clearing extension storage in Chrome immediately removes all locally stored settings and cached scan results.
