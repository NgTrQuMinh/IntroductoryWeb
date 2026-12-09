#!/usr/bin/env node
/**
 * Nạp dữ liệu mẫu cho môi trường phát triển/demo từ file khách điền:
 * `docs/Khảo sát/0.4_Tai_nguyen/03_Noi_dung/menu.csv`.
 *
 *   npm run seed:demo
 *
 * Script chạy lại được nhiều lần (upsert theo slug), không xoá món đã có.
 * KHÔNG dùng cho production: nội dung thật phải nhập qua trang quản trị.
 */
const fs = require('node:fs');
const path = require('node:path');

const { connectDatabase, disconnectDatabase } = require('../src/config/db');
const { Category, Item } = require('../src/model');
const { slugify } = require('../src/utils/slugify');

const CSV_PATH = path.resolve(__dirname, '../../docs/Khảo sát/0.4_Tai_nguyen/03_Noi_dung/menu.csv');

/** Đọc CSV phân cách `;` (bỏ BOM, bỏ dòng trống). */
function readMenu(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const [headerLine, ...lines] = text.split(/\r?\n/).filter((line) => line.trim() !== '');
  const header = headerLine.split(';').map((cell) => cell.trim());

  return lines.map((line) => {
    const cells = line.split(';').map((cell) => cell.trim());
    return Object.fromEntries(header.map((key, index) => [key, cells[index] ?? '']));
  });
}

async function seed() {
  const rows = readMenu(CSV_PATH);
  if (rows.length === 0) {
    console.log('[seed] menu.csv không có dòng dữ liệu nào.');
    return;
  }

  const categoryOrder = new Map();
  const categoryIds = new Map();

  for (const row of rows) {
    const name = row.nhom;
    if (!categoryOrder.has(name)) categoryOrder.set(name, categoryOrder.size);

    const slug = slugify(name);
    await Category.updateOne(
      { slug },
      {
        $set: { name, slug, order: categoryOrder.get(name), isActive: true },
      },
      { upsert: true },
    );

    const category = await Category.findOne({ slug }).select('_id');
    categoryIds.set(name, category._id);
  }

  let created = 0;
  let updated = 0;

  for (const [index, row] of rows.entries()) {
    const slug = slugify(row.ten_mon);

    const result = await Item.updateOne(
      { slug },
      {
        $set: {
          name: row.ten_mon,
          slug,
          description: row.mo_ta,
          price: Number(row.gia),
          unit: row.don_vi || 'phần',
          category: categoryIds.get(row.nhom),
          order: index,
          isActive: row.dang_ban === '1',
        },
        $setOnInsert: { image: '' },
      },
      { upsert: true },
    );

    if (result.upsertedCount > 0) created += 1;
    else updated += 1;
  }

  console.log(
    `[seed] ${categoryOrder.size} nhóm, ${created} món mới, ${updated} món cập nhật (nguồn: menu.csv).`,
  );
}

connectDatabase()
  .then(async (connected) => {
    if (!connected) {
      console.error('[seed] Chưa kết nối được MongoDB — kiểm tra MONGODB_URI trong Server/.env.');
      process.exitCode = 1;
      return;
    }
    await seed();
  })
  .catch((error) => {
    console.error('[seed] Lỗi:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
