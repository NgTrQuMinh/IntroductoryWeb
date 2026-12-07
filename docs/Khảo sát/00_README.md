# Thư mục Khảo sát — Hồ sơ Phase 0 (WBS 0.x)

Nơi lưu toàn bộ hồ sơ khảo sát và chốt phạm vi trước khi code. Mỗi tệp tương ứng một việc trong sheet **WBS** của `docs/WBS_Website_Gioi_Thieu.xlsx`.

## Danh mục tệp

| Tệp | Việc WBS | Nội dung | Trạng thái |
|---|---|---|---|
| `0.1_Bien_ban_khao_sat.md` | 0.1 | Biên bản khảo sát: mục tiêu, người xem, chức năng cần có, tài nguyên, ngân sách, mốc thời gian | ✅ Đã soạn (v1.0 — có mục `[giả định]` chờ thay bằng dữ liệu thật) |
| `0.2_Ban_mo_ta_chuc_nang.md` | 0.2 | Phạm vi chốt: 8 chức năng bắt buộc, 4 nên có, 4 ngoài phạm vi, 25 endpoint, 7 collection, tiêu chí nghiệm thu, ma trận truy vết | ✅ Đã soạn (v1.0 — phụ lục hợp đồng) |
| `0.3_Bao_gia_va_hop_dong.md` | 0.3 | Báo giá 7.500.000đ (45 ngày công), hợp đồng 12 điều, biên nhận cọc, lịch thanh toán, lưu ý thuế | ✅ Đã soạn (v1.0 — chờ ký và nhận cọc) |
| `0.4_Tai_nguyen/` | 0.4 | Thư mục tài nguyên: checklist 12 hạng mục, quy tắc đặt tên, mẫu `menu.csv`, `gioi_thieu.md`, `thong_tin_co_so.md` | ✅ Đã tạo khung (⬜ chờ khách giao tài nguyên) |

## Quy ước

- Tên tệp **không dấu** để tránh lỗi encoding khi làm việc trên Git/CI; nội dung bên trong vẫn là tiếng Việt có dấu.
- Nội dung dựng mẫu được đánh dấu `[giả định]` — phải thay bằng dữ liệu khảo sát thật trước khi gửi khách.
- Bản gửi khách: xuất PDF/Markdown từ tệp tương ứng, **bỏ Phụ lục B** (ghi chú nội bộ) và mục "Lưu ý thực tế".
- Khi khách xác nhận (Zalo/email/hợp đồng), lưu ảnh chụp bằng chứng và cập nhật cột Trạng thái trong WBS.

## Thứ tự thực hiện Phase 0

```
0.1 Khảo sát (biên bản)  →  0.2 Chốt phạm vi  →  0.3 Ký hợp đồng + nhận cọc 30–40%
                                                        ↓
                                              0.4 Thu tài nguyên (hạn 18/12)
                                                        ↓
                                              1.1 Thiết kế (sitemap, màu, font)
                                                        ↓
                                              1.2 Wireframe  →  1.3 Khách duyệt
                                                        ↓
                                              2.1 Cấu hình repo  →  2.2 Khung client + server
```

Chưa nhận cọc thì **không bắt đầu code**; chưa đủ tài nguyên bắt buộc (logo, 10 ảnh món, bảng menu, thông tin cơ sở) thì **không hẹn ngày duyệt thiết kế**.

## Hồ sơ các giai đoạn khác

| Giai đoạn | Thư mục | Nội dung |
|---|---|---|
| 0 | `docs/Khảo sát/` | Khảo sát, phạm vi, báo giá – hợp đồng, tài nguyên khách |
| 1 | `docs/Thiết kế/` | Sitemap, bảng màu, font, wireframe mobile, biên bản duyệt |
| 2 | `docs/Khởi tạo/` | Cấu hình repo (ESLint/Prettier/husky), khung Vite + Express, `/api/health` |

## Liên kết tài liệu gốc

- `docs/Báo cáo hướng làm và phân tích hệ thống website giới thiệu.pdf` — định hướng, kiến trúc, API, kế hoạch 10 giai đoạn.
- `docs/WBS_Website_Gioi_Thieu.xlsx` — 39 việc, 46 ngày làm việc, mốc 14/12/2026 → 15/02/2027.
