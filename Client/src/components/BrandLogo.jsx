import { CoffeeBeanIcon } from './icons.jsx';

/**
 * Logo chữ theo phương án dự phòng ở WBS 1.1 mục 2.2:
 * "chữ Nhà Gỗ font Lora 600 + biểu tượng hạt cà phê tối giản".
 * Khách chưa cung cấp file logo thật (thư mục 0.4 đang trống) — thay bằng <img> khi có.
 */
export default function BrandLogo({ tone = 'dark', className = '' }) {
  const light = tone === 'light';

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <CoffeeBeanIcon
        className={`h-7 w-7 shrink-0 ${light ? 'text-brand-200' : 'text-brand-600'}`}
      />
      <span
        className={`font-heading text-[1.0625rem] font-semibold leading-tight ${
          light ? 'text-white' : 'text-ink'
        }`}
      >
        Cà phê Nhà Gỗ
      </span>
    </span>
  );
}
