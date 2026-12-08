# Thư mục Frontend — hồ sơ Phase 4 (WBS 4.x)

Tài liệu giao diện web công khai. Mỗi tệp ứng với một việc trong sheet WBS.

## Danh mục tệp

| Tệp | Việc WBS | Nội dung | Trạng thái |
|---|---|---|---|
| `4.1_Khung_React.md` | 4.1 | Router 5 route, axios + biến môi trường, Tailwind theo design tokens | ✅ v1.0 |
| `4.2_Layout.md` | 4.2 | Header dính, footer 4 tầng, drawer menu mobile, layout dùng chung + 40 check CDP | ✅ v1.0 |

## Trạng thái Phase 4

```
4.1 Khung React: router, axios, Tailwind, env API   ✅ xong
4.2 Header, footer, layout responsive               ✅ xong (40/40 check trên Chrome thật)
4.3 Trang chủ: hero, món nổi bật, giờ mở cửa        ⬜ tiếp theo
4.4 Trang menu: lọc nhóm, tìm món                   ⬜
4.5 Trang giới thiệu                                ⬜
4.6 Trang liên hệ + form gửi tin                    ⬜
4.7 Kiểm thử giao diện, tối ưu ảnh                  ⬜
```

## Quy ước

- Mã nguồn trong `Client/src/`; trang ở `pages/`, thành phần dùng lại ở `components/`.
- Điều hướng khai báo một lần ở `Client/src/config/navigation.js`; thông tin quán ở `Client/src/config/site.js`.
- Màu/font/khoảng cách lấy từ `@theme` trong `Client/src/index.css` (nguồn: `docs/Thiết kế/design-tokens.css`).
- Gọi API qua `services/api.js`, không gọi `fetch`/`axios` trực tiếp trong component.
- Biến môi trường mới phải thêm vào `Client/.env.example`.
- Tên tệp tài liệu không dấu; nội dung và giao diện dùng tiếng Việt.
