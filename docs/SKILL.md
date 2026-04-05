# Napthe — Skill Configuration for AI Agents

> File này chỉ định các **Antigravity Skills** được ưu tiên sử dụng khi làm việc với dự án này.
> Agent phải tham khảo và áp dụng các skill tương ứng trước khi viết code.

---

## 🛠️ Stack chính

| Layer       | Tech                                      | Skill áp dụng                    |
|-------------|-------------------------------------------|----------------------------------|
| Desktop     | Electron 33 (main + preload + IPC)        | `powershell-windows`             |
| Frontend    | React 18 + Vite 6 + HashRouter            | `react-patterns`, `react-best-practices` |
| Styling     | TailwindCSS 3 + tailwind-scrollbar        | `tailwind-patterns`              |
| Icons       | lucide-react                              | `iconsax-library` (tham khảo)   |
| Build/Pack  | electron-builder → `.exe`                 | `build`                          |
| Debugging   | DevTools, IPC tracing                     | `debugger`, `systematic-debugging` |

---

## 📋 Skills theo từng tác vụ

### 🎨 UI / Component Development

**Skill ưu tiên:**
- **`react-patterns`** — Modern React hooks, composition, performance
- **`tailwind-patterns`** — TailwindCSS v3 utility patterns, design tokens
- **`design-spells`** — Micro-interactions, hover effects, animations
- **`cc-skill-frontend-patterns`** — Frontend best practices cho React

**Quy tắc:**
- Ưu tiên dùng CSS class đã định nghĩa trong `index.css` (`.card`, `.btn-primary`, `.input`, ...)
- Không tự tạo màu ad-hoc — dùng màu từ design token trong `tailwind.config.js`
- Mọi scrollable container dùng: `overflow-y-auto scrollbar-thin scrollbar-thumb-surface-border scrollbar-track-transparent`

---

### ⚡ Electron / IPC Development

**Skill ưu tiên:**
- **`powershell-windows`** — Terminal commands, Windows path handling
- **`javascript-pro`** — Node.js patterns trong `electron/main.js`
- **`debugger`** — Trace IPC errors, preload context issues

**Quy tắc:**
- KHÔNG gọi `window.electron` trực tiếp → dùng hook `useElectron()`
- Handler mới phải expose trong `preload.js` qua `contextBridge`
- Mọi IPC handler phải có error handling: `try/catch` + return `{ success, data, error }`

---

### 🔌 API / Service Layer

**Skill ưu tiên:**
- **`api-patterns`** — REST API design, response formats
- **`javascript-pro`** — Async/await, fetch, axios patterns

**Quy tắc:**
- Logic API tập trung trong `src/services/` — KHÔNG viết trong component
- Service function export dạng: `async function doSomething(params) { ... }`
- Dùng `useAsync.js` hook để manage async state trong component

---

### 🐛 Debugging

**Skill ưu tiên:**
- **`debugger`** — Systematic bug analysis
- **`systematic-debugging`** — Root cause analysis trước khi fix
- **`error-detective`** — Trace error từ IPC → renderer

---

### 🧪 Code Quality / Review

**Skill ưu tiên:**
- **`code-reviewer`** — Review trước khi commit
- **`cc-skill-coding-standards`** — TypeScript/JS standards
- **`react-patterns`** — Đảm bảo hook rules, memo, performance

---

### 📦 Build & Release

**Skill ưu tiên:**
- **`build`** — Build pipeline
- **`powershell-windows`** — Windows packaging commands

**Quy tắc:**
- Build production: `npm run build` → `npm run build:electron`
- Output `.exe` trong thư mục `release/`

---

## 🚨 Quy tắc bắt buộc (Agent phải tuân theo)

```
1. ĐỌC AGENTS.md trước khi thay đổi bất kỳ file nào
2. HashRouter — KHÔNG dùng BrowserRouter (Electron dùng file://)
3. Service layer — KHÔNG gọi API trong component
4. useElectron() — KHÔNG dùng window.electron trực tiếp
5. Design tokens — KHÔNG dùng màu hardcode, dùng Tailwind tokens
6. id attribute — LUÔN thêm vào buttons/inputs để dễ test
7. PascalCase — Component files (GotitPage.jsx)
8. camelCase — Hook/util/service files (gotit.service.js)
```

---

## 📁 File quan trọng cần đọc trước khi sửa

| File                                      | Tại sao quan trọng                          |
|-------------------------------------------|---------------------------------------------|
| `electron/main.js`                        | Entry point, toàn bộ IPC handlers           |
| `electron/preload.js`                     | contextBridge API — ảnh hưởng mọi IPC call |
| `src/App.jsx`                             | Route definitions                           |
| `src/components/layout/Sidebar.jsx`       | PRIMARY_NAV — thêm tab mới vào đây         |
| `src/hooks/useElectron.js`               | Cổng giao tiếp renderer ↔ main             |
| `src/constants/index.js`                  | ROUTES, STORAGE_KEYS, STATUS constants      |
| `tailwind.config.js`                      | Design tokens, brand colors                 |
| `src/index.css`                           | Global CSS classes (.card, .btn-*, ...)     |

---

## 🗂️ Thêm Tab mới — Checklist nhanh

```
[ ] 1. src/pages/<TenTab>/<TenTab>Page.jsx  — tạo page component
[ ] 2. src/App.jsx                           — thêm <Route>
[ ] 3. src/components/layout/Sidebar.jsx    — thêm vào PRIMARY_NAV
[ ] 4. src/services/<ten-tab>.service.js    — tạo service (nếu cần API)
[ ] 5. src/constants/index.js               — thêm ROUTES.<TEN_TAB>
```
