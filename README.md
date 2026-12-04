# ManageBac Attendance Checker / ManageBac 考勤遗漏检查器

A strictly **read-only**, privacy-first Chrome Extension for IB / ManageBac teachers and coordinators to batch-check missing attendance (`ANC` / unmarked) across multiple classes and export direct links to every missed date.

一款**严格只读、100% 本地运行**的 Chrome 扩展，帮助所有使用 ManageBac 的老师和学科主任批量检查多个班级的考勤遗漏（`ANC` / 未点名），并自动记录每一天的直达链接。

---

## ✨ Features / 核心功能

- **Auto-Detect ManageBac & Fetch Classes（自动识别并拉取班级）**: Open the extension and open ManageBac — the extension automatically detects your school's ManageBac domain (`*.managebac.com` / `*.managebac.cn`) and lists all classes in `My Classes` (or `All Classes` for coordinators). Filter by keyword and check the classes you want to audit.
- **Also Supports Chrome Bookmarks & Manual Links（支持书签与手动粘贴）**: Import classes grouped by Chrome bookmark folders or paste ManageBac class URLs directly.
- **Strictly Read-Only（严格只读，绝不修改数据）**: Never clicks Save or modifies any attendance mark.
- **Automatic Timetable & Multi-Period Support（自动适配课表与连堂课）**: Follows ManageBac's own `Previous Day` schedule calendar (automatically skipping weekends, non-class days, and school holidays) and checks every period pane on multi-period days.
- **Rate-Limit Protection & One-Click Retry（防限流与失败重试）**: Built-in HTTP 429 detection with exponential backoff, pause/resume, "Recheck Missing Classes", and "Retry Failed Classes".
- **Optional Local Teacher Mapping（可选本地老师对照表）**: Paste two columns (`Class<Tab>Teacher`) from Excel or Google Sheets to match missing attendance directly to the assigned teacher (stored locally in your browser only).
- **Export & Share（一键导出）**: Export UTF-8 CSV (opens cleanly in Excel) or copy a plain-text checklist with direct ManageBac date URLs.

---

## 📦 Installation / 安装方法（Chrome 浏览器）

1. Download or clone this repository (or download and unzip the latest release `.zip`).
   下载或克隆本仓库（或下载 Releases 里的压缩包并解压）。
2. Open Chrome and visit: `chrome://extensions`
   在 Chrome 地址栏打开：`chrome://extensions`
3. Turn on **Developer mode** (top-right corner).
   打开右上角的 **「开发者模式」**。
4. Click **Load unpacked** (top-left corner) and select the `managebac-attendance-checker` folder.
   点击左上角 **「加载已解压的扩展程序」**，选择解压后的文件夹。
5. Pin **ManageBac Attendance Checker** to your Chrome toolbar.
   点击右上角拼图图标，将插件固定到工具栏即可永久使用。

---

## 🚀 Usage / 使用步骤

1. Click the extension icon to open the dashboard.
   点击工具栏图标打开检查面板。
2. Open and sign in to your school's **ManageBac** in another Chrome tab (if not already open).
   在另一个标签页打开并登录你所在学校的 ManageBac（如已打开则无需重复操作）。
3. The extension automatically detects your ManageBac account and loads your class list. Search/check the classes you want to audit.
   插件会自动识别你的学校域名并拉取所有班级，在列表中筛选并勾选需要检查的班级。
4. Choose the **Start Date** and **End Date**, then click **开始检查 (Start Scan)**.
   设定起止日期，点击 **「开始检查」**。
5. Click **打开当天考勤 ↗** on any missed date to jump straight to that day in ManageBac, or click **导出 CSV** / **复制遗漏清单**.
   检查完成后可直接点击链接补登考勤，或导出 CSV / 复制清单。

---

## ☕ Support / 支持作者

If this extension saved you time during end-of-term reporting, you can support ongoing maintenance on Ko-fi:
如果这个插件帮你在期末省下了宝贵时间，欢迎请作者喝杯咖啡：

👉 https://ko-fi.com/hzjkt

## 🔒 Privacy / 隐私声明

100% local execution in your Chrome browser. Zero backend servers, zero tracking, zero data collection. See [PRIVACY.md](PRIVACY.md) for full details.

## 📄 License

MIT License — see [LICENSE](LICENSE).
