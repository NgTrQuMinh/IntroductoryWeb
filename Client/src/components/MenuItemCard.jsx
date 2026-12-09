import { useState } from 'react';

import { formatPrice } from '../utils/format.js';
import { CoffeeBeanIcon } from './icons.jsx';

/**
 * Một dòng món trong trang Menu (wireframe 1.2 mục 2):
 * ảnh 72×72 (96×96 từ tablet), tên, mô tả tối đa 2 dòng, giá dạng `25.000đ`.
 *
 * Món chưa có ảnh hoặc ảnh lỗi dùng khung xám có icon ly (0.2 F03),
 * nhờ vậy bố cục không nhảy khi khách giao ảnh thật.
 */
export default function MenuItemCard({ item }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = Boolean(item.image) && !imageFailed;

  return (
    <article className="flex gap-3 rounded-lg border border-line bg-surface p-3 sm:gap-4 sm:p-4">
      {hasImage ? (
        <img
          src={item.image}
          alt={item.name}
          width="96"
          height="96"
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-[72px] w-[72px] shrink-0 rounded-md object-cover sm:h-24 sm:w-24"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-md border border-line bg-neutral-100 text-neutral-400 sm:h-24 sm:w-24"
        >
          <CoffeeBeanIcon className="h-7 w-7" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <h3 className="font-heading text-base font-semibold leading-snug">{item.name}</h3>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{item.description}</p>
        )}
        <p className="mt-2 font-semibold tabular-nums text-brand-700">
          {formatPrice(item.price)}
          {item.unit && <span className="text-xs font-normal text-muted">&nbsp;· {item.unit}</span>}
        </p>
      </div>
    </article>
  );
}
