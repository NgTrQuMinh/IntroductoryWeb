import { useEffect } from 'react';

/**
 * Đặt `<title>` + `<meta name="description">` riêng cho từng trang (0.2 F01/F08).
 * Khi rời trang, trả lại giá trị trước đó để không rò rỉ giữa các route.
 */
export function usePageMeta({ title, description }) {
  useEffect(() => {
    const previousTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content') ?? null;

    if (title) document.title = title;
    if (description && meta) meta.setAttribute('content', description);

    return () => {
      document.title = previousTitle;
      if (meta && previousDescription !== null) meta.setAttribute('content', previousDescription);
    };
  }, [title, description]);
}
