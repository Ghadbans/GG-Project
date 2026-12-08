---
trigger: always_on
description: Mandatory multi-repository routing and session-start / post-upgrade completion gate for Global Gate ERP (GG-Project) and Zayn WhatsApp Bot (whatsapp-gemini-bot).
---

# Mandatory Upgrade & Multi-Repository Routing Protocol

These rules apply automatically on **EVERY** new conversation across all laptops without needing user reminders.

---

## 1. Multi-Repository Path Routing (Zero Confusion)

There are **two distinct Git repositories** on disk. Never confuse them or run git/file commands in the wrong repository:

| Project | GitHub Remote | Exact Local Path | Scope |
| --- | --- | --- | --- |
| **Global Gate ERP** | `Ghadbans/GG-Project` | `d:\GG\GG-Managment2026\ancient-kepler Pro` | Web Portal (`dist_web/`), Server API (`server/`), Electron Desktop (`.exe`), Android Mobile (`.apk`) |
| **Zayn WhatsApp Bot** | `Ghadbans/whatsapp-gemini-bot` | `C:\Users\GG\whatsapp-gemini-bot` | Zayn WhatsApp Orchestrator (`bot.js`), City Agents (`agents/*.js`), `ZAYN_MEMORY.md`, `scripts/predeploy_gate.js` |

### Automatic Routing Rule
- Whenever any prompt mentions **Zayn**, WhatsApp city agents (**`Beirut`**, **`Shanghai`**, **`Zurich`**, **`Tokyo`**, **`Cairo`**, **`Geneva`**), **`ZAYN_MEMORY.md`**, **`shanghai_supply.js`**, or **`whatsapp-gemini-bot`**:
  1. **Immediately switch** into `C:\Users\GG\whatsapp-gemini-bot` (do **NOT** run `git pull`, `npm test`, or file lookups inside `d:\GG\GG-Managment2026\ancient-kepler Pro`).
  2. Run `git -C "C:\Users\GG\whatsapp-gemini-bot" pull origin main` (or `cd "C:\Users\GG\whatsapp-gemini-bot"` then `git pull origin main`).
  3. Read `C:\Users\GG\whatsapp-gemini-bot\ZAYN_MEMORY.md` (including its Mandatory Post-Upgrade Completion Gate) before making any changes.
  4. On other laptops where the username or drive differs, resolve `%USERPROFILE%\whatsapp-gemini-bot` (or locate the folder whose `git remote -v` points to `Ghadbans/whatsapp-gemini-bot`).

---

## 2. Mandatory Session-Start & Post-Upgrade Completion Gate for `GG-Project` (Rule 141)

### Session-Start Requirements
1. Always read `SYSTEM_ARCHITECTURE_AND_PROGRESS.md` in `d:\GG\GG-Managment2026\ancient-kepler Pro` before modifying any code.
2. Check `git status` before destructive git operations and never run `git reset --hard` without explicit user permission.

### Mandatory Post-Upgrade Completion Gate
Every code upgrade or bug fix in `GG-Project` **MUST** conclude with all 5 steps below before reporting completion:

1. **Incremental Version Bump (`v3.7.x`)** synchronized across all version files (when shipping code/release changes):
   - `package.json` (`version`)
   - `server/package.json` (`version`)
   - `server/index.js` (`APP_VERSION` / version constant)
   - `server/routes/downloadRoutes.js` (version + `RELEASE_NOTES`)
   - `android/app/build.gradle` (`versionCode` + `versionName`)
2. **All Automated Quality & Security Gates Passing (0 Failures)**:
   - `node scripts/pre-build-check.js`
   - `node scripts/security-check.js --auto-start`
   - `node scripts/regression-check.js --auto-start`
3. **Build & Sync All Affected Artifacts**:
   - Whenever client, mobile, or desktop files change, build & sync Web (`dist_web/`), Electron Desktop (`.exe`, `.blockmap`, `latest.yml`), and signed Android Release APK (`.apk`) via `node scripts/sync-releases.js`.
4. **Architecture Rule Documentation**:
   - Document a new sequentially numbered **Rule** (e.g., `Rule 141`, `Rule 142`, ...) at the bottom of `SYSTEM_ARCHITECTURE_AND_PROGRESS.md`.
5. **Git Commit & Push**:
   - Stage all intended changes, commit with a clear descriptive message, and `git push origin main`.
