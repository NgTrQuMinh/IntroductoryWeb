import { useEffect } from 'react';

/**
 * Đặt `<title>` + `<meta name="description">` riêng cho từng trang (0.2 F01/F08).
 * Khi rời trang, trả lại giá trị trước đó để không rò rỉ giữa các route.
 *
 * `robots` (tuỳ chọn) dùng cho khu quản trị: `noindex, nofollow` để Google không
 * đưa trang đăng nhập/admin vào kết quả tìm kiếm.
 */
export function usePageMeta({ title, description, robots }) {
  useEffect(() => {
    const previousTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content') ?? null;

    let robotsMeta = document.querySelector('meta[name="robots"]');
    const createdRobots = Boolean(robots) && !robotsMeta;
    const previousRobots = robotsMeta?.getAttribute('content') ?? null;

    if (robots) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.setAttribute('name', 'robots');
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute('content', robots);
    }

    if (title) document.title = title;
    if (description && meta) meta.setAttribute('content', description);

    return () => {
      document.title = previousTitle;
      if (meta && previousDescription !== null) meta.setAttribute('content', previousDescription);

      if (robots && robotsMeta) {
        if (createdRobots) {
          robotsMeta.remove();
        } else if (previousRobots !== null) {
          robotsMeta.setAttribute('content', previousRobots);
        } else {
          robotsMeta.removeAttribute('content');
        }
      }
    };
  }, [title, description, robots]);
}
