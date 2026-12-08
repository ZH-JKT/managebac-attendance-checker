# AGENTS.md — ManageBac Attendance Checker (`ZH-JKT/managebac-attendance-checker`)

## 开发与发版规则

1. **日常更新**：只改我指定的功能，测试后列出改动和结果。不修改插件权限，不把学校数据、账号或密钥写进代码或日志。
2. **「更新插件」不等于「发版」**：除非我明确说「发版」，不要打或推送 `v*` 标签，不要运行发布工作流，也不要上传商店。
3. **收到「发版」指令后**：核对商店当前版本和待审版本，调高 `manifest.json` 版本号，测试并验证安装包，然后把已确认的改动推到 `main`。运行 `.github/workflows/publish-cws.yml`，选择 `main`、`publish=true`。沿用现有 GitHub Actions Secrets，无需重新配置 Google 授权。
4. **发版汇报口径**：发版后给我版本号和 GitHub Actions 链接。`PENDING_REVIEW` 只代表已送审；只有官方商店显示新版可安装，才算正式上架。
