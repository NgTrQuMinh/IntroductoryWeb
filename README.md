# Website giới thiệu Cà phê Nhà Gỗ

Website giới thiệu cơ sở kinh doanh nhỏ: **React (Vite) + Express + MongoDB (Mongoose)**.
Dự án mẫu cho quán cà phê — 4 trang công khai + 1 khu quản trị.

> Tài liệu dự án: `docs/` — khảo sát & hợp đồng (`docs/Khảo sát/`), thiết kế (`docs/Thiết kế/`), ghi chú khởi tạo (`docs/Khởi tạo/`).

## Yêu cầu

- Node.js ≥ 20 (đang dùng Node 24)
- npm ≥ 10
- Tài khoản MongoDB Atlas (gói M0 miễn phí là đủ)

## Cài đặt

```bash
npm install                 # cài cho cả root, client và server (npm workspaces)

# Tạo file biến môi trường cho server
# Windows PowerShell:
Copy-Item Server/.env.example Server/.env
# macOS/Linux:
cp Server/.env.example Server/.env
```

Mở `Server/.env` và điền `MONGODB_URI` (chuỗi kết nối Atlas). Để trống thì server vẫn chạy nhưng `/api/health` báo `db: "disconnected"`.

## Chạy

```bash
npm run dev        # chạy song song API (5000) và web (5173)
npm run dev:server # chỉ chạy API
npm run dev:client # chỉ chạy web
```

- Web: <http://localhost:5173>
- API: <http://localhost:5000/api/health>

## Kiểm tra chất lượng

```bash
npm run lint         # ESLint (client + server)
npm run lint:fix
npm test             # test server (node:test), không cần CSDL
npm run format       # Prettier ghi đè
npm run format:check # Prettier chỉ kiểm tra
npm run build        # build client ra Client/dist
```

Trước mỗi commit, **husky + lint-staged** tự chạy ESLint/Prettier trên các file đã stage.

## Cấu trúc

```
.
├── Client/                 # React + Vite
│   ├── public/
│   └── src/
│       ├── services/api.js # lớp gọi API dùng chung
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
├── Server/                 # Express + Mongoose
│   ├── public/             # file tĩnh (favicon, robots.txt, ảnh upload sau này)
│   └── src/
│       ├── config/         # env.js, db.js
│       ├── controller/     # health, item, category
│       ├── middleware/     # notFound, errorHandler, validate (zod)
│       ├── model/          # User, Category, Item, Settings, Message, Gallery, Appointment
│       ├── routes/         # health, item, category
│       ├── services/       # item.service.js, category.service.js
│       ├── utils/          # ApiError, slugify, validators
│       ├── validation/     # schema zod cho item/category
│       ├── app.js          # khởi tạo Express
│       └── server.js       # kết nối DB + listen + graceful shutdown
├── docs/                   # hồ sơ dự án theo từng phase WBS
├── eslint.config.mjs
├── .prettierrc.json
└── package.json            # workspaces + script chung
```

## API hiện có

| Method | Đường dẫn             | Mô tả                                    | Kết quả   |
| ------ | --------------------- | ---------------------------------------- | --------- |
| GET    | `/api`                | Thông tin API + danh sách endpoint       | 200       |
| GET    | `/api/health`         | Trạng thái server + DB                   | 200       |
| GET    | `/api/health/ready`   | Readiness: DB đã sẵn sàng chưa           | 200 / 503 |
| GET    | `/api/categories`     | Nhóm món đang hiển thị                   | 200       |
| POST   | `/api/categories`     | Thêm nhóm (chưa gắn xác thực — 3.4)      | 201       |
| PUT    | `/api/categories/:id` | Sửa nhóm                                 | 200       |
| DELETE | `/api/categories/:id` | Ẩn nhóm (chặn nếu còn món đang hiển thị) | 200       |
| GET    | `/api/items`          | Danh sách món, lọc/tìm kiếm/phân trang   | 200       |
| GET    | `/api/items/:slug`    | Chi tiết món theo slug                   | 200       |
| POST   | `/api/items`          | Thêm món                                 | 201       |
| PUT    | `/api/items/:id`      | Sửa món                                  | 200       |
| DELETE | `/api/items/:id`      | Ẩn món (xoá mềm)                         | 200       |

Bộ lọc `GET /api/items`: `?category=<id-hoặc-slug>&q=<từ khoá>&page=1&limit=20&includeInactive=true`.

Mọi lỗi trả về cùng một định dạng:

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [] } }
```

## Lỗi thường gặp

| Lỗi                                | Nguyên nhân                                               | Cách xử lý                                             |
| ---------------------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| `querySrv ECONNREFUSED`            | Node dùng resolver `127.0.0.1` không trả lời truy vấn SRV | Điền `DNS_SERVERS=1.1.1.1,8.8.8.8` trong `Server/.env` |
| `Could not connect to any servers` | IP chưa được whitelist trên Atlas                         | Atlas → Network Access → thêm IP hiện tại              |
| `db: "disconnected"`               | `MONGODB_URI` trống hoặc sai                              | Kiểm tra lại chuỗi kết nối trong `Server/.env`         |
| Cổng 5000/5173 đang bận            | Tiến trình cũ chưa tắt                                    | Đổi `PORT` trong `.env` hoặc tắt tiến trình cũ         |

## Quy ước

- Server dùng **CommonJS** (`require`), Client dùng **ESM** (`import`).
- Không commit `.env`; mọi biến mới phải thêm vào `.env.example`.
- Định dạng lỗi API thống nhất `{ success, error: { code, message } }`.
- Màu/font/ khoảng cách lấy từ `docs/Thiết kế/design-tokens.css`, không hard-code.
