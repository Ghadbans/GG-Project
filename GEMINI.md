# Global Gate Workspace Instructions (`GEMINI.md`)

This file is automatically loaded on every conversation in `d:\GG\GG-Managment2026\ancient-kepler Pro`. Follow these rules strictly on every session across all laptops.

---

## 1. Multi-Repository Path Routing (Zero Confusion)

- **Global Gate ERP (`Ghadbans/GG-Project`)**:
  - **Path**: `d:\GG\GG-Managment2026\ancient-kepler Pro`
  - **Scope**: Web Portal (`dist_web/`), Node/Express Server API (`server/`), Electron Desktop (`.exe`), Android Capacitor App (`.apk`).
- **Zayn WhatsApp Bot (`Ghadbans/whatsapp-gemini-bot`)**:
  - **Exact Path on Disk**: `C:\Users\GG\whatsapp-gemini-bot` (fallback on other laptops: `%USERPROFILE%\whatsapp-gemini-bot` or any local clone whose `origin` is `Ghadbans/whatsapp-gemini-bot`).
  - **Scope**: Zayn WhatsApp Orchestrator (`bot.js`), city agents (`agents/*.js`), `ZAYN_MEMORY.md`, `scripts/predeploy_gate.js`.

### Routing Rule
Whenever a user prompt mentions **Zayn**, WhatsApp city agents (**`Beirut`**, **`Shanghai`**, **`Zurich`**, **`Tokyo`**, **`Cairo`**, **`Geneva`**), **`ZAYN_MEMORY.md`**, or **`whatsapp-gemini-bot`**, you **MUST** automatically switch into `C:\Users\GG\whatsapp-gemini-bot`:
1. Run `git pull origin main` inside `C:\Users\GG\whatsapp-gemini-bot` (never inside `ancient-kepler Pro`).
2. Read `C:\Users\GG\whatsapp-gemini-bot\ZAYN_MEMORY.md` (including its Mandatory Post-Upgrade Completion Gate) before making any edits.

---

## 2. Mandatory Session-Start & Post-Upgrade Gate for `GG-Project` (Rule 141)

1. **Read Architecture First**: Always read `SYSTEM_ARCHITECTURE_AND_PROGRESS.md` before modifying code in `GG-Project`.
2. **Post-Upgrade Completion Gate**: Every code upgrade or fix in `GG-Project` MUST conclude with:
   - **(a) Incremental Version Bump (`v3.7.x`)** synchronized across `package.json`, `server/package.json`, `server/index.js`, `server/routes/downloadRoutes.js` (`RELEASE_NOTES`), and `android/app/build.gradle` (`versionCode` + `versionName`).
   - **(b) Automated Verification (0 Failures)**:
     - `node scripts/pre-build-check.js`
     - `node scripts/security-check.js --auto-start`
     - `node scripts/regression-check.js --auto-start`
   - **(c) Build & Sync Releases**: Build and sync Web (`dist_web/`), Electron Desktop (`.exe`), and signed Android Release (`.apk`) via `node scripts/sync-releases.js` whenever client/mobile/desktop files change.
   - **(d) Architecture Log**: Document a new sequentially numbered Rule in `SYSTEM_ARCHITECTURE_AND_PROGRESS.md`.
   - **(e) Git Push**: Commit and `git push origin main`.

See also [.agent/rules/mandatory-upgrade-protocol.md](.agent/rules/mandatory-upgrade-protocol.md) and [.agents/rules/git_history_protection.md](.agents/rules/git_history_protection.md).
