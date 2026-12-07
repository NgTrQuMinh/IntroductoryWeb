# Thư mục Thiết kế — Hồ sơ Phase 1 (WBS 1.x)

Hồ sơ thiết kế của website, dùng làm **nguồn tham chiếu duy nhất** khi code ở Phase 4. Mọi thay đổi bố cục, màu, font sau khi khách duyệt đều phải ghi vào `1.3` và được duyệt lại (hoặc tính phí theo Điều 7 hợp đồng).

## Danh mục tệp

| Tệp | Việc WBS | Nội dung | Trạng thái |
|---|---|---|---|
| `1.1_Sitemap_va_nhan_dien.md` | 1.1 | Sitemap 12 trang, điều hướng, luồng người dùng, bảng màu có độ tương phản đo được, 2 font, thang chữ/spacing/radius, quy cách component, SEO mẫu | ✅ v1.0 — chờ khách duyệt |
| `1.2_Wireframe_mobile.md` | 1.2 | Phác thảo 360px cho Trang chủ, Menu, Liên hệ, Admin (4 màn + sheet + trạng thái lỗi/tải/rỗng) | ✅ v1.0 — chờ khách duyệt |
| `1.3_Bien_ban_duyet_thiet_ke.md` | 1.3 | Quy trình 2 vòng duyệt, phiếu góp ý, bảng thay đổi phiên bản, biên bản ký xác nhận, mẫu tin nhắn | ⬜ Chờ khách ký |
| `design-tokens.css` | 1.1 | Biến CSS: màu, font, spacing, radius, shadow + reset tối thiểu | ✅ Sẵn sàng dùng |

## Quyết định thiết kế đã chốt (tóm tắt cho người code)

| Hạng mục | Quyết định |
|---|---|
| Phong cách | Mộc mạc – ấm – yên tĩnh; gỗ sáng, nền kem, ảnh thật của quán |
| Màu chính | `--brand-600 #7A4E2D` (nâu gỗ), nền `--bg #FBF8F3` (kem) |
| Màu phụ | `--accent-700 #3F5734` (lá trà) cho trạng thái tích cực |
| Font | Tiêu đề **Lora**, nội dung **Be Vietnam Pro** (đúng 2 font) |
| Cỡ chữ nền | 16px / line-height 1.625; input ≥ 16px để iOS không zoom |
| Lưới | Mobile 1 cột, padding ngang 16px; desktop container 1120px, 12 cột |
| Vùng chạm | ≥ 44×44px, nút chính cao 48px |
| Bo góc | input 8px, card 12px, sheet/hero 16px |
| Icon | Lucide outline, 24px, stroke 1.75 |
| Ảnh | hero 4:5, món 1:1, không gian 3:2; ≤ 300KB/ảnh |

## Cách dùng khi code (Phase 4)

```text
client/
└── src/
    ├── styles/
    │   └── tokens.css        ← copy từ docs/Thiết kế/design-tokens.css
    └── ...
```

1. Copy `design-tokens.css` vào `client/src/styles/`, import trước Tailwind.
2. Cấu hình Tailwind theo đoạn `tailwind.config.js` trong `1.1` mục 3 — **không hard-code mã màu** trong component.
3. Bố cục lấy theo `1.2`; sai lệch so với wireframe phải ghi vào `1.3`.
4. Font self-host: `npm i @fontsource/lora @fontsource/be-vietnam-pro`, import weight 400/500/600.

## Trạng thái Phase 1

```
1.1 Sitemap + màu + font   ✅ xong, chờ duyệt
1.2 Wireframe 4 màn hình   ✅ xong, chờ duyệt
1.3 Khách duyệt            ⬜ đang chờ  →  ký xong mới sang Phase 2/4
```
