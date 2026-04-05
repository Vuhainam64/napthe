# Nạp thẻ — Agent Documentation

> **Đọc file này trước khi thay đổi bất kỳ file nào.**
> Tài liệu dành cho AI agents (Antigravity, Claude, Copilot...) hiểu kiến trúc project.

---

## 1. Tổng quan

| Mục          | Chi tiết                            |
|--------------|-------------------------------------|
| **Tên app**  | Nạp thẻ                             |
| **Mục đích** | Nạp thẻ & chuyển tiền SMS tự động  |
| **Stack**    | Vite 6 · React 18 · TailwindCSS 3 · Electron 33 |
| **UI Lib**   | `lucide-react` (duy nhất được dùng cho icons) |
| **Router**   | react-router-dom v6 (HashRouter - bắt buộc cho Electron) |

---

## 2. Cấu trúc thư mục

```
napthe/
├── electron/                 # Electron main process
│   ├── main.js               # Entry point, BrowserWindow
│   ├── preload.js            # contextBridge — API an toàn cho renderer
│   ├── db/
│   │   └── index.js          # better-sqlite3 singleton + schema migrations
│   └── ipc/
│       ├── index.js          # Register tất cả IPC modules
│       ├── window.js         # Window controls (minimize, maximize, close)
│       ├── db.js             # CRUD handlers cho SQLite
│       └── gotit-api.js      # Automation engine, multi-threaded workers
│
├── src/
│   ├── main.jsx              # React entry point
│   ├── App.jsx               # Route definitions
│   ├── index.css             # Global styles + Tailwind directives
│   │
│   ├── assets/
│   │   └── logo/
│   │       ├── logo.png      # App logo
│   │       ├── gotit.png     # Gotit brand logo (dùng trong sidebar)
│   │       └── index.jsx     # Re-export: { Logo, LogoGotit }
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── MainLayout.jsx   # Shell: Titlebar + Sidebar + Outlet
│   │   │   ├── Titlebar.jsx     # Custom frameless titlebar
│   │   │   └── Sidebar.jsx      # Icon-only sidebar (60px), tooltip via React Portal
│   │   │
│   │   └── ui/                  # Global reusable UI primitives
│   │       └── NumberInput.jsx  # Custom number input (+/- buttons, formatted display)
│   │
│   ├── pages/
│   │   ├── Gotit/
│   │   │   ├── GotitPage.jsx    # Main page
│   │   │   └── components/      # ← Components đặc thù của Gotit (KHÔNG phải global)
│   │   │       ├── ExportModal.jsx
│   │   │       ├── LinkImportModal.jsx
│   │   │       ├── LinkTable.jsx
│   │   │       ├── PhoneImportModal.jsx
│   │   │       └── PhoneTable.jsx
│   │   └── NotFoundPage.jsx
│   │
│   ├── hooks/
│   │   ├── useElectron.js      # Safe IPC access hook
│   │   └── useAsync.js         # Async state management
│   │
│   ├── services/
│   │   └── gotit.service.js    # IPC bridge: linksDB, phonesDB, automation, exportService
│   │
│   └── utils/
│       ├── network.js          # Phone carrier detection (detectCarrier, getAllCarriers)
│       └── format.js           # formatCurrency, formatDateTime, maskPhone
│
└── docs/
    ├── AGENTS.md             # Kiến trúc tổng quan (file này)
    └── SKILL.md              # Skills chỉ định cho AI agents
```

---

## 3. Quy tắc BẮTBUỘC cho Icons

> ⚠️ **RULE: Chỉ dùng `lucide-react` cho ALL icons trong toàn bộ dự án. Không dùng emoji ở BẤT KỲ đâu trong code.**

```jsx
// ✅ ĐÚNG — JSX
import { Trash2, Download, AlertTriangle, Zap } from 'lucide-react'
<Trash2 size={14} className="text-red-400" />

// ✅ ĐÚNG — Log messages (plain text only)
sendLog('success', `+${value}đ -> ${phone}`)
sendLog('warn', `W${id}: Hết link`)
sendLog('error', `Lỗi: ${msg}`)

// ❌ SAI — emoji làm icon trong JSX
<span>⚠️ Cảnh báo</span>

// ❌ SAI — emoji trong log strings
sendLog('info', `🚀 Bắt đầu...`)
sendLog('error', `❌ Lỗi: ${msg}`)
```

---

## 4. Design System

### 4.1 Color Palette

| Token             | Value       | Dùng cho                    |
|-------------------|-------------|------------------------------|
| surface           | #0f1117     | Nền chính (body)            |
| surface-1         | #161b27     | Sidebar, titlebar           |
| surface-2         | #1c2232     | Card nền                    |
| surface-border    | #2e3a52     | Đường viền                  |
| brand-500         | #2563eb     | Primary action color        |
| brand-600         | #1d4ed8     | Button, active state        |
| accent-green      | #22c55e     | Success                     |
| accent-red        | #ef4444     | Error / Danger              |
| accent-yellow     | #eab308     | Warning                     |

### 4.2 CSS Component Classes (index.css)

| Class              | Mô tả                              |
|--------------------|-------------------------------------|
| .card              | Surface card với border + shadow   |
| .btn-primary       | Primary button                     |
| .btn-secondary     | Secondary button                   |
| .btn-danger        | Danger button                      |
| .btn-ghost         | Ghost button                       |
| .input             | Form input field                   |

### 4.3 Scrollbar Pattern

```html
overflow-y-auto scrollbar-thin scrollbar-thumb-surface-border scrollbar-track-transparent
```

### 4.4 Number Input

Dùng `NumberInput` từ `@components/ui/NumberInput` — KHÔNG dùng `<input type="number">` vì trình duyệt/Electron hiện nút spinner xấu.

```jsx
import NumberInput from '@components/ui/NumberInput'
<NumberInput value={val} onChange={setVal} min={10000} max={1000000} step={10000} suffix="đ" />
```

---

## 5. Component Placement Rules

| Loại component | Đặt ở đâu |
|---|---|
| Dùng ở nhiều pages | `src/components/ui/` |
| Layout shell | `src/components/layout/` |
| Chỉ dùng trong 1 page | `src/pages/<PageName>/components/` |

Ví dụ: `ExportModal`, `PhoneTable`, `LinkTable` chỉ dùng trong `GotitPage` → đặt trong `src/pages/Gotit/components/`.

---

## 6. Thêm Tab Mới

1. Tạo page: `src/pages/<TenTab>/<TenTab>Page.jsx`
2. Tạo components dir: `src/pages/<TenTab>/components/` (nếu cần)
3. Thêm route vào `src/App.jsx`
4. Thêm logo/image vào `src/assets/logo/` + export từ `index.jsx`
5. Thêm nav item vào `PRIMARY_NAV` trong `src/components/layout/Sidebar.jsx`
6. Tạo service: `src/services/<ten-tab>.service.js`

---

## 7. Electron IPC Architecture

```
Renderer (React)                     Main Process
─────────────────                    ───────────────────
useElectron() hook  ─── invoke ────→ electron/ipc/db.js
                                     electron/ipc/gotit-api.js
                                     electron/ipc/window.js
```

- **Tất cả API calls (HTTP)** → Main process only (tránh CORS)
- **Database** → Main process only (better-sqlite3 không chạy trong renderer)
- Renderer chỉ gọi qua: `window.electron.invoke(channel, ...args)`

### IPC Channels hiện có

**Links:**
- `gotit:links:getAll` / `add` / `delete` / `clearUnused` / `clearAll`
- `gotit:links:exportCount` / `gotit:links:export`

**Phones:**
- `gotit:phones:getAll` / `add` / `delete` / `updateNetwork` / `updateAmount`
- `gotit:phones:clearPending` / `clearAll`
- `gotit:phones:exportCount` / `gotit:phones:export`

**Automation:**
- `gotit:run:start` (config: `{ concurrency, delaySeconds }`)
- `gotit:run:stop` / `gotit:run:status`

**Events (main → renderer):**
- `gotit:log` → `{ type: 'info'|'success'|'warn'|'error', message, time }`
- `gotit:progress` → `{ type: 'started'|'stopped'|'success'|'error'|... }`

---

## 8. Path Aliases (vite.config.js)

| Alias        | Trỏ đến            |
|--------------|---------------------|
| @            | src/               |
| @components  | src/components/    |
| @pages       | src/pages/         |
| @hooks       | src/hooks/         |
| @services    | src/services/      |
| @utils       | src/utils/         |
| @assets      | src/assets/        |

---

## 9. Scripts

```bash
npm run dev            # Vite + Electron song song
npm run rebuild        # Rebuild native modules (chạy sau npm install)
npm run build          # Build Vite production
npm run build:electron # Package .exe
```

> ⚠️ **Sau `npm install` luôn chạy `npm run rebuild`** — `better-sqlite3` là native module cần match ABI của Electron.

---

## 10. Quy tắc Code

- **KHÔNG** gọi `fetch`/`axios` trong renderer — dùng IPC → service layer
- **KHÔNG** dùng `window.electron` trực tiếp — dùng hook `useElectron()`
- **KHÔNG** dùng `<input type="number">` — dùng `NumberInput` component
- **KHÔNG** dùng emoji/unicode làm icon trong JSX — chỉ `lucide-react`
- **LUÔN** dùng `HashRouter` (Electron dùng `file://` protocol)
- **LUÔN** thêm `id` attribute vào buttons/inputs quan trọng
- Sau thay đổi Main process → **phải restart Electron** (Vite hot-reload chỉ cho Renderer)
- Amount tối thiểu: **10.000đ**, bội số **10.000đ**

---

## 11. Tabs hiện tại

| Tab ID  | Route    | Page          | Status |
|---------|----------|---------------|--------|
| gotit   | /gotit   | GotitPage.jsx | Done   |

**Status Legend:** `Base` = scaffold | `WIP` = đang làm | `Done` = hoàn chỉnh
