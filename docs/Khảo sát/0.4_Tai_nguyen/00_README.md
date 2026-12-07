# THƯ MỤC TÀI NGUYÊN DỰ ÁN

**Mã việc:** WBS 0.4 — Thu thập logo, ảnh, nội dung từ khách
**Đầu ra theo WBS:** Thư mục tài nguyên đủ để bắt đầu thiết kế và nhập liệu
**Ngày lập:** 07/12/2026 · **Hạn thu đủ:** 18/12/2026

Đây là nơi khách (hoặc bạn) đặt toàn bộ tư liệu thô. Chỉ khi thư mục này đủ theo checklist bên dưới mới bắt đầu Phase 1 (thiết kế) — thiếu ảnh/nội dung thì thiết kế sẽ phải làm lại.

---

## 1. Cấu trúc thư mục

```
0.4_Tai_nguyen/
├── 00_README.md              ← file này: checklist + quy tắc
├── 01_Logo/                  ← logo file gốc + biến thể
├── 02_Anh/
│   ├── khong_gian/           ← ảnh mặt tiền, bên trong, bàn ghế
│   ├── mon_banh/             ← ảnh đồ uống, bánh (dùng cho Menu)
│   └── khac/                 ← ảnh nhân viên, sự kiện, chi tiết
├── 03_Noi_dung/
│   ├── menu.csv              ← bảng món để nhập vào hệ thống
│   ├── gioi_thieu.md         ← nội dung trang Giới thiệu
│   └── thong_tin_co_so.md    ← địa chỉ, giờ mở cửa, liên hệ, bản đồ
├── 04_Phap_ly/               ← giấy phép, chứng từ (nếu có)
└── 05_Hop_dong/              ← hợp đồng đã ký, biên nhận cọc (bản scan)
```

## 2. Checklist tài nguyên

| # | Tài nguyên | Yêu cầu kỹ thuật | Nơi lưu | Người giao | Hạn | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | Logo gốc | File AI/PSD/SVG/PNG nền trong, ≥ 1000px | `01_Logo/` | Khách | 16/12 | ⬜ |
| 2 | Logo biến thể | Bản ngang, bản vuông, bản 1 màu (nếu có) | `01_Logo/` | Khách | 16/12 | ⬜ |
| 3 | Ảnh không gian | ≥ 5 ảnh, file gốc ≥ 1600px | `02_Anh/khong_gian/` | Khách | 18/12 | ⬜ |
| 4 | Ảnh món/bánh | ≥ 10 ảnh, mỗi món chính 1 ảnh | `02_Anh/mon_banh/` | Khách | 18/12 | ⬜ |
| 5 | Ảnh khác | Nhân viên, sự kiện, chi tiết quán | `02_Anh/khac/` | Khách | 18/12 | ⬜ |
| 6 | Bảng menu | Tên món, giá, mô tả ngắn | `03_Noi_dung/menu.csv` | Khách | 16/12 | ⬜ |
| 7 | Nội dung giới thiệu | 300–500 từ (hoặc bản nháp để viết lại) | `03_Noi_dung/gioi_thieu.md` | Khách | 18/12 | ⬜ |
| 8 | Thông tin cơ sở | Địa chỉ, giờ mở cửa 7 ngày, SĐT, Zalo, link Maps | `03_Noi_dung/thong_tin_co_so.md` | Khách | 15/12 | ⬜ |
| 9 | Tài khoản Google Business | Quyền quản trị hồ sơ địa điểm | Ghi chú ngoài repo | Khách | 20/12 | ⬜ |
| 10 | Tên miền mong muốn | Tên + đuôi (.vn/.com) | `03_Noi_dung/thong_tin_co_so.md` | Thống nhất | 15/12 | ⬜ |
| 11 | Giấy phép kinh doanh (nếu cần) | Bản scan/ảnh | `04_Phap_ly/` | Khách | 20/12 | ⬜ |
| 12 | Hợp đồng đã ký + biên nhận cọc | Bản scan/ảnh | `05_Hop_dong/` | Bạn | Sau khi ký | ⬜ |

**Quy tắc:** mục 1, 4, 6, 8 là **bắt buộc để bắt đầu thiết kế**. Thiếu 4 nhóm này thì không hẹn ngày duyệt thiết kế.

## 3. Quy tắc đặt tên file

```
<số thứ tự>_<mô tả ngắn>_<kích thước>.<đuôi>
```

| Loại | Ví dụ đúng | Ví dụ sai |
|---|---|---|
| Logo | `logo_chinh_2000px.png` | `Logo (1) copy.png` |
| Ảnh không gian | `kg_01_mat_tien_2000.jpg` | `IMG_20261120_103045.jpg` |
| Ảnh món | `mon_01_ca_phe_sua_da.jpg` | `z123456.jpg` |
| Nội dung | `gioi_thieu_v2.md` | `noidungmoi.txt` |

- Không dấu, không khoảng trắng, không ký tự `()[]{}+&`.
- Ảnh món nên đặt tên trùng với `ten_file_anh` trong `menu.csv` để nhập liệu không nhầm.

## 4. Yêu cầu kỹ thuật ảnh

| Chỉ tiêu | Yêu cầu |
|---|---|
| Định dạng nhận | JPG, PNG, WebP (không nhận ảnh chụp màn hình) |
| Kích thước tối thiểu | 1600px cạnh dài (ảnh nền), 800px (ảnh món) |
| Dung lượng gửi khách | ≤ 10MB/ảnh (bản gốc); bản web sẽ được nén xuống ≤ 300KB |
| Ảnh từ Facebook/Zalo | **Không dùng** — bị nén mất chi tiết. Yêu cầu gửi lại file gốc qua Google Drive |
| Quyền sử dụng | Khách xác nhận ảnh do khách chụp hoặc có quyền dùng (tránh ảnh lấy trên mạng) |
| Nội dung ảnh | Không có người lạ mặt rõ nét, không có logo hãng khác, không có giá/khuyến mãi cũ |

## 5. Cách nhận tài nguyên từ khách

1. **Tạo thư mục Google Drive** tên `Nhà Gỗ — Tài nguyên website`, chia sẻ quyền chỉnh sửa cho khách, đặt đúng 3 thư mục con: `Logo`, `Anh`, `Noi_dung`.
2. Gửi khách **đúng 3 file mẫu** (`menu.csv`, `gioi_thieu.md`, `thong_tin_co_so.md`) — khách điền trực tiếp, không cần gửi tin nhắn rời rạc.
3. Sau mỗi lần khách gửi, bạn **sao chép vào thư mục này** và tick checklist mục 2, ghi ngày nhận.
4. Ảnh dung lượng lớn: giữ bản gốc ngoài repo (Drive), trong repo chỉ để bản đã nén dùng cho web.

## 6. Mẫu tin nhắn nhắc khách (gửi Zalo)

> Chào anh/chị, để kịp tiến độ thiết kế, em cần 3 nhóm tài liệu trước **18/12**:
> 1. Logo file gốc (AI/PSD/PNG — không phải ảnh chụp từ Facebook)
> 2. Khoảng 15 ảnh: 5 ảnh không gian + 10 ảnh món, gửi qua Google Drive giúp em
> 3. Bảng menu (em gửi file mẫu, anh/chị điền tên món + giá) và 3–5 câu giới thiệu quán
> Anh/chị gửi muộn ngày nào thì ngày bàn giao dời tương ứng ngày đó ạ.

## 7. Việc cần làm khi đã nhận đủ

| Bước | Việc | Kết quả |
|---|---|---|
| 1 | Kiểm tra đủ 4 nhóm bắt buộc (mục 2) | Checklist tick hết |
| 2 | Kiểm tra bản quyền ảnh, xác nhận bằng tin nhắn | Ảnh chụp tin nhắn khách xác nhận |
| 3 | Nén ảnh về ≤ 300KB, đổi tên theo quy tắc | Thư mục `02_Anh/` sạch |
| 4 | Nhập `menu.csv` thành dữ liệu mẫu để test API | Dữ liệu trong MongoDB |
| 5 | Cập nhật WBS: 0.4 → Hoàn thành 100% | Ảnh chụp sheet WBS |
| 6 | Bắt đầu 1.1 — sitemap, bảng màu, font | Tệp thiết kế |

## 8. Lưu ý

- Ảnh gốc **không nên commit vào Git** (repo phình nhanh). Thêm `02_Anh/*.jpg`, `02_Anh/*.png` vào `.gitignore` ở giai đoạn 2.1, hoặc dùng Git LFS nếu cần giữ.
- Không đưa thông tin nhạy cảm (số tài khoản, giấy tờ tuỳ thân) vào repo công khai. `04_Phap_ly/` và `05_Hop_dong/` nên để ngoài Git.
- Nếu khách không có ảnh đẹp: đề xuất phương án **ảnh tạm** (ảnh stock có giấy phép hoặc ảnh chụp bằng điện thoại theo hướng dẫn), ghi rõ trong biên bản là sẽ thay sau.
