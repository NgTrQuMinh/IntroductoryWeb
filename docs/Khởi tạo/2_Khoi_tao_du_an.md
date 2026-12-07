# PHASE 2 — KHỞI TẠO DỰ ÁN

**Mã việc:** WBS 2.1 + 2.2
**Ngày thực hiện:** 07/12/2026
**Môi trường:** Windows 11 · Node 24.18.0 · npm 12.0.2
**Trạng thái:** ✅ Hoàn thành — đã commit `3e4a4b2` (nhánh `main`)

---

## 1. Việc 2.1 — Repo, cấu hình code

### 2.1.1. Đã tạo

| Hạng mục | Tệp | Nội dung |
|---|---|---|
| Repo Git | (đã có sẵn) | nhánh `main`, remote `origin`, commit docs trước đó |
| Bỏ qua file rác | `.gitignore` | `node_modules`, `dist`, `.env*` (giữ `.env.example`), log, coverage, file tạm Office `~$*`, ảnh upload, tài nguyên nặng của khách |
| Mẫu biến môi trường | `Server/.env.example` | `NODE_ENV`, `PORT`, `APP_NAME`, `MONGODB_URI`, `CORS_ORIGIN`, `DNS_SERVERS` |
| ESLint | `eslint.config.mjs` | flat config: server CommonJS + globals node; client ESM + JSX + plugin react-hooks/react-refresh |
| Prettier | `.prettierrc.json`, `.prettierignore` | `singleQuote`, `printWidth 100`, `trailingComma all`, `endOfLine lf`; bỏ qua `docs/`, `dist`, `package-lock.json` |
| Kiểm tra trước commit | `.husky/pre-commit` + `lint-staged` | `npx lint-staged`: `*.js/jsx` → `eslint --fix` + `prettier`; `*.css/json/md/html` → `prettier` |
| Quản lý đa gói | `package.json` (root) | npm workspaces `Client`, `Server`; script `dev`, `build`, `lint`, `format` |
| Chuẩn hoá xuống dòng | `.gitattributes` | `* text=auto eol=lf`; shell/husky bắt buộc LF (tránh hook hỏng trên macOS/Linux); ảnh & tệp nhị phân khai báo `binary` |

### 2.1.2. Lệnh đã chạy

```bash
npm install -D eslint @eslint/js globals eslint-plugin-react-hooks \
  eslint-plugin-react-refresh prettier husky lint-staged concurrently
npx husky init
# sửa .husky/pre-commit thành: npx lint-staged
```

### 2.1.3. Bằng chứng đạt

```text
npm run lint   → 0 error, 0 warning
npm run format:check
               → All matched files use Prettier code style!

# Kiểm tra hook thật: cố tình commit 1 file có lỗi no-undef
git commit -m "probe: kiem tra pre-commit"
  ✖ eslint --fix:
    Client/src/__probe.js  1:22  error  'bienKhongTonTai' is not defined  no-undef
  husky - pre-commit script failed (code 1)
→ Commit bị chặn đúng như mong đợi; đã xoá file thử và commit lại sạch.
```

> Lưu ý: rule mới `react-hooks/set-state-in-effect` (ESLint 10) đã bắt lỗi gọi `setState` trực tiếp trong `useEffect` ở `App.jsx`. Đã sửa bằng cách chuyển sang `useEffect` fetch + state do promise cập nhật, nút "Kiểm tra lại" tăng `attempt` (setState trong event handler).

---

## 2. Việc 2.2 — Khung client + server + MongoDB + /api/health

### 2.2.1. Client (`Client/`)

| Tệp | Vai trò |
|---|---|
| `package.json` | `react 19.3`, `react-dom 19.3`, `vite 8.4`, `@vitejs/plugin-react 6.3` |
| `vite.config.js` | cổng 5173, proxy `/api` → `http://localhost:5000` |
| `index.html` | `lang="vi"`, title + meta description, favicon riêng |
| `src/main.jsx` | mount React 19 (`createRoot`) |
| `src/App.jsx` | trang tạm: gọi `GET /api/health`, hiển thị API / phiên bản / môi trường / trạng thái DB / uptime, nút thử lại |
| `src/services/api.js` | lớp `api.get()` dùng `fetch`, đọc `VITE_API_URL`, ném lỗi theo `error.code` |
| `src/index.css` | style tối thiểu dùng lại màu trong `design-tokens.css` (Phase 4 sẽ thay bằng Tailwind) |

### 2.2.2. Server (`Server/`)

Giữ nguyên cấu trúc thư mục bạn đã tạo (`config`, `controller`, `middleware`, `model`, `routes`, `services`, `utils`, `validation`) — chỉ thêm file, không đổi tên.

| Tệp | Vai trò |
|---|---|
| `src/config/env.js` | đọc `.env` bằng dotenv, gom cấu hình + parse `CORS_ORIGIN`, `DNS_SERVERS` |
| `src/config/db.js` | `mongoose.connect`, state mapping, `connectDatabase/disconnectDatabase/isDbReady`; tuỳ chọn `dns.setServers` |
| `src/controller/health.controller.js` | `getHealth`, `getReady` |
| `src/routes/health.routes.js` | `/` và `/ready` |
| `src/routes/index.js` | gắn `/api`, route gốc giới thiệu endpoint |
| `src/middleware/notFound.js` | 404 đúng định dạng lỗi |
| `src/middleware/errorHandler.js` | bắt lỗi tập trung, ẩn stack ở production |
| `src/app.js` | helmet, cors, json limit 100kb, morgan, static, `/api`, 404, error |
| `src/server.js` | kết nối DB → listen → graceful shutdown (SIGINT/SIGTERM) |

Thư viện: `express 5.3`, `mongoose 9.13`, `dotenv 18`, `cors 2.8`, `helmet 8.3`, `morgan 1.12`, `nodemon 3.1`.

### 2.2.3. Bằng chứng đạt (đã chạy thật)

```text
GET /api/health
{"success":true,"data":{"status":"ok","service":"server","version":"0.1.0",
 "env":"development","db":"connected","uptime":9,"timestamp":"2026-12-07T15:52:03.887Z"}}

GET /api/health/ready   → 200  {"success":true,"data":{"status":"ready","db":"connected"}}
GET /api/khong-ton-tai  → 404  {"success":false,"error":{"code":"NOT_FOUND",...}}

npm run dev
[API] [db] Đã kết nối MongoDB Atlas.
[API] [server] ... http://localhost:5000 (development) · db: connected
[WEB] VITE v8.4.1 ready — http://localhost:5173/
GET http://localhost:5173/api/health → 200 (proxy hoạt động)

npm run build  → dist/index.html 0.74 kB, JS 221.62 kB (gzip 69.60 kB), built in 138ms
```

---

## 3. Sự cố đã gặp và cách xử lý

### 3.1. `querySrv ECONNREFUSED` khi kết nối Atlas

**Triệu chứng**

```text
[db] Kết nối thất bại: querySrv ECONNREFUSED _mongodb._tcp.<cluster>.mongodb.net
```

**Nguyên nhân:** `dns.getServers()` trả về `['127.0.0.1']` — Node dùng resolver nội bộ của máy, resolver này không trả lời truy vấn SRV (UDP 53). Windows vẫn phân giải được (`Resolve-DnsName` OK) vì dùng resolver khác.

**Cách xử lý:** thêm biến `DNS_SERVERS` (tuỳ chọn, không bắt buộc trên máy khác):

```env
DNS_SERVERS=1.1.1.1,8.8.8.8
```

`config/db.js` gọi `dns.setServers()` **trước** `mongoose.connect()`; nếu biến trống thì giữ nguyên hành vi mặc định.

> Cách khác không cần sửa code: dùng chuỗi kết nối **không phải SRV** (`mongodb://ac-xxx-shard-00-00...:27017,...`) lấy từ Atlas → Connect → "Connect your application" bản `mongodb://`.

### 3.2. ESLint 10 bắt lỗi `setState` trong `useEffect`

Xem ghi chú ở mục 1.3.

---

## 4. Khác biệt so với báo cáo gốc (có chủ đích)

| Điểm | Báo cáo | Thực tế | Lý do |
|---|---|---|---|
| Tên thư mục server | `controllers/`, `middlewares/`, `models/` | `controller/`, `middleware/`, `model/` (số ít) | Giữ đúng khung bạn đã tạo sẵn |
| Quản lý gói | 2 thư mục rời | npm workspaces | Một lệnh `npm install`, một lệnh `npm run dev` |
| Phiên bản | Express 4, Mongoose 8 | Express 5.3, Mongoose 9.13 | npm cài bản mới nhất; code không dùng API bị loại bỏ |
| Thêm route | Chỉ `/api/health` | thêm `/api/health/ready` | Phân biệt "server sống" và "DB sẵn sàng" để kiểm thử tự động sau này |
| Thư viện HTTP client | axios (Phase 4) | `fetch` trong `services/api.js` | Tránh thêm phụ thuộc khi chưa cần; sẽ thay ở việc 4.1 nếu cần interceptor |

---

## 5. Cách cấu hình MongoDB Atlas (làm một lần)

1. Đăng nhập <https://cloud.mongodb.com> → **Create** cluster **M0 (Free)**.
2. **Database Access** → Add New Database User → quyền *Read and write to any database*.
3. **Network Access** → Add IP Address → thêm IP hiện tại (hoặc `0.0.0.0/0` chỉ khi demo, **không dùng cho production**).
4. **Clusters → Connect → Drivers** → copy chuỗi `mongodb+srv://...`.
5. Thay `<password>` bằng mật khẩu user (không để ký tự `@`, `:` trong mật khẩu hoặc phải encode).
6. Dán vào `Server/.env` → `MONGODB_URI=...` → chạy `npm run dev:server` → kiểm tra `db: "connected"`.

**Bảo mật:** `.env` đã nằm trong `.gitignore`. Nếu lỡ commit, phải **đổi mật khẩu user Atlas ngay** và xoá khỏi lịch sử Git.

---

## 6. Checklist nghiệm thu 2.1 + 2.2

- [x] `.gitignore` chặn `node_modules`, `dist`, `.env`, log, file tạm Office
- [x] `.env.example` có đủ 6 biến, không chứa giá trị thật
- [x] ESLint chạy được cho cả client và server, 0 lỗi
- [x] Prettier kiểm tra pass
- [x] Husky pre-commit chặn commit có lỗi lint (đã thử bằng file `__probe.js`)
- [x] Client Vite chạy ở 5173, build production thành công
- [x] Server Express chạy ở 5000, có helmet/cors/morgan
- [x] Kết nối MongoDB Atlas thành công (`db: "connected"`)
- [x] `GET /api/health` trả `status: "ok"`
- [x] `GET /api/health/ready` trả 200 khi DB sẵn sàng, 503 khi chưa
- [x] 404 trả đúng định dạng `{ success:false, error:{ code, message } }`
- [x] Proxy `/api` từ Vite sang Express hoạt động
- [x] `.env` không bị commit

## 7. Việc tiếp theo — Phase 3 (Backend)

| Việc | Nội dung |
|---|---|
| 3.1 | Model `users`, `categories`, `items`, `settings` |
| 3.2 | Model `messages`, `gallery` (`appointments` chỉ khi làm P3) |
| 3.3 | API `items` + `categories` (CRUD) + validate bằng zod |
| 3.4 | Đăng nhập admin (bcryptjs + JWT) + middleware xác thực |
| 3.5 | Bảo mật: `express-rate-limit`, `hpp`, xử lý lỗi |
| 3.6 | Script tạo tài khoản admin |

> Bổ sung so với WBS: 9 endpoint còn thiếu (`settings`, `gallery`, `messages`, cập nhật `categories`) đã ghi trong `docs/Khảo sát/0.2_Ban_mo_ta_chuc_nang.md` mục 6.3 — làm luôn ở Phase 3.
