const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { User, Category, Item, Settings } = require('../src/model');
const { slugify } = require('../src/utils/slugify');

/** Trả về danh sách đường dẫn lỗi validation của document. */
async function validationErrors(doc) {
  try {
    await doc.validate();
    return [];
  } catch (error) {
    return Object.keys(error.errors);
  }
}

describe('slugify', () => {
  it('bỏ dấu tiếng Việt và thay khoảng trắng bằng gạch nối', () => {
    assert.equal(slugify('Cà phê sữa đá'), 'ca-phe-sua-da');
    assert.equal(slugify('Bánh mì chảo'), 'banh-mi-chao');
    assert.equal(slugify('Đặc biệt!'), 'dac-biet');
  });

  it('trả chuỗi rỗng khi không còn ký tự hợp lệ', () => {
    assert.equal(slugify('!!!'), '');
    assert.equal(slugify(undefined), '');
  });
});

describe('User', () => {
  it('chuẩn hoá email và băm mật khẩu', async () => {
    const user = new User({ email: 'ADMIN@NhaGo.vn ', name: 'Chủ quán' });
    await user.setPassword('nhago2027');

    assert.equal(user.email, 'admin@nhago.vn');
    assert.match(user.passwordHash, /^\$2[aby]\$/);
    assert.notEqual(user.passwordHash, 'nhago2027');
    assert.deepEqual(await validationErrors(user), []);
    assert.equal(await user.verifyPassword('nhago2027'), true);
    assert.equal(await user.verifyPassword('sai-mat-khau'), false);
  });

  it('không trả passwordHash ra JSON', async () => {
    const user = new User({ email: 'admin@nhago.vn', name: 'Chủ quán' });
    await user.setPassword('nhago2027');

    const json = user.toJSON();
    assert.equal(json.passwordHash, undefined);
    assert.equal(json.loginAttempts, undefined);
    assert.equal(json.lockedUntil, undefined);
  });

  it('chặn email sai và mật khẩu dưới 8 ký tự', async () => {
    const user = new User({ email: 'khong-phai-email', name: 'X' });
    assert.ok((await validationErrors(user)).includes('email'));

    const valid = new User({ email: 'a@b.vn', name: 'X' });
    await assert.rejects(() => valid.setPassword('1234567'), /ít nhất 8 ký tự/);
  });

  it('khoá tài khoản sau 5 lần đăng nhập sai', () => {
    const user = new User({ email: 'a@b.vn', name: 'X' });
    for (let attempt = 0; attempt < 5; attempt += 1) user.registerFailedLogin();

    assert.equal(user.isLocked(), true);
    assert.equal(user.loginAttempts, 0);
    assert.ok(user.lockedUntil > new Date());
  });
});

describe('Category', () => {
  it('tự sinh slug từ tên', async () => {
    const category = new Category({ name: 'Cà phê' });
    assert.deepEqual(await validationErrors(category), []);
    assert.equal(category.slug, 'ca-phe');
  });

  it('chặn tên rỗng và tên không tạo được slug', async () => {
    assert.ok((await validationErrors(new Category({ name: '   ' }))).includes('name'));
    assert.deepEqual(await validationErrors(new Category({ name: '!!!' })), ['slug']);
  });
});

describe('Item', () => {
  const categoryId = '652f1f77bcf86cd799439011';

  it('tự sinh slug, đơn vị mặc định là "phần"', async () => {
    const item = new Item({ name: 'Cà phê sữa đá', price: 25000, category: categoryId });
    assert.deepEqual(await validationErrors(item), []);
    assert.equal(item.slug, 'ca-phe-sua-da');
    assert.equal(item.unit, 'phần');
    assert.equal(item.isActive, true);
  });

  it('chặn giá âm, giá lẻ và thiếu nhóm', async () => {
    const negative = new Item({ name: 'X', price: -1, category: categoryId });
    assert.deepEqual(await validationErrors(negative), ['price']);

    const decimal = new Item({ name: 'X', price: 25000.5, category: categoryId });
    assert.deepEqual(await validationErrors(decimal), ['price']);

    const noCategory = new Item({ name: 'X', price: 1 });
    assert.deepEqual(await validationErrors(noCategory), ['category']);
  });

  it('cho phép giá 0', async () => {
    const free = new Item({ name: 'Nước lọc', price: 0, category: categoryId });
    assert.deepEqual(await validationErrors(free), []);
  });
});

describe('Settings', () => {
  it('có sẵn 7 ngày mở cửa và key "main"', async () => {
    const settings = new Settings({});
    assert.deepEqual(await validationErrors(settings), []);
    assert.equal(settings.openingHours.length, 7);
    assert.equal(settings.key, 'main');
  });

  it('chặn trùng thứ, giờ sai định dạng và giờ đóng trước giờ mở', async () => {
    const duplicate = new Settings({
      openingHours: [
        { day: 1, open: '07:00', close: '22:00' },
        { day: 1, open: '08:00', close: '21:00' },
      ],
    });
    assert.ok((await validationErrors(duplicate)).includes('openingHours'));

    const badFormat = new Settings({ openingHours: [{ day: 1, open: '25:00', close: '22:00' }] });
    assert.ok((await validationErrors(badFormat)).includes('openingHours.0.open'));

    const reversed = new Settings({ openingHours: [{ day: 1, open: '22:00', close: '07:00' }] });
    assert.ok((await validationErrors(reversed)).includes('openingHours.0.close'));
  });

  it('bỏ qua kiểm tra giờ với ngày nghỉ', async () => {
    const closedDay = new Settings({
      openingHours: [{ day: 1, open: '22:00', close: '07:00', closed: true }],
    });
    assert.deepEqual(await validationErrors(closedDay), []);
  });

  it('chặn email sai', async () => {
    assert.deepEqual(await validationErrors(new Settings({ email: 'sai-email' })), ['email']);
  });
});

describe('Chỉ mục (index)', () => {
  it('khai báo đúng index unique và index tra cứu menu', () => {
    assert.equal(User.schema.path('email').options.unique, true);
    assert.equal(Category.schema.path('slug').options.unique, true);
    assert.equal(Item.schema.path('slug').options.unique, true);
    assert.equal(Settings.schema.path('key').options.unique, true);

    const itemIndexes = Item.schema.indexes().map(([keys]) => JSON.stringify(keys));
    assert.ok(itemIndexes.some((keys) => keys.includes('"category"')));
    assert.ok(itemIndexes.some((keys) => keys.includes('"isActive"') && keys.includes('"order"')));
  });
});
