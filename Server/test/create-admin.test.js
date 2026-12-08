// Kiểm thử script tạo admin (không cần CSDL: dùng model giả).
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { parseCli, validateInput, createAdmin, main } = require('../scripts/create-admin');

/** Model giả ghi lại lời gọi để kiểm tra. */
function fakeModel({ existing = null } = {}) {
  const calls = { queried: [], saved: [] };

  class FakeUser {
    static async findByEmail(email) {
      calls.queried.push(email);
      return existing;
    }

    constructor(doc) {
      Object.assign(this, doc);
      this._id = '652f1f77bcf86cd799439011';
    }

    async setPassword(plain) {
      this.passwordHash = `bcrypt(${plain})`;
    }

    async save() {
      calls.saved.push(this);
      return this;
    }
  }

  return { Model: FakeUser, calls };
}

describe('parseCli', () => {
  it('đọc tham số dài và ngắn', () => {
    assert.deepEqual(
      { ...parseCli(['--email', 'a@b.vn', '--name', 'Chủ quán']) },
      {
        email: 'a@b.vn',
        name: 'Chủ quán',
        help: false,
      },
    );
    assert.deepEqual(
      { ...parseCli(['-e', 'a@b.vn', '-n', 'X']) },
      {
        email: 'a@b.vn',
        name: 'X',
        help: false,
      },
    );
  });

  it('nhận --help và từ chối tham số lạ / tham số vị trí', () => {
    assert.equal(parseCli(['--help']).help, true);
    assert.throws(() => parseCli(['--khong-co']));
    assert.throws(() => parseCli(['admin@nhago.vn']));
  });
});

describe('validateInput', () => {
  it('chuẩn hoá email, tên và áp tên mặc định', () => {
    assert.deepEqual(validateInput({ email: ' ADMIN@NhaGo.vn ', password: 'nhago2027' }), {
      email: 'admin@nhago.vn',
      name: 'Quản trị viên',
      password: 'nhago2027',
    });
  });

  it('báo mọi lỗi cùng lúc bằng tiếng Việt', () => {
    assert.throws(
      () => validateInput({ email: 'sai-email', password: '123' }),
      (error) => /Email không hợp lệ/.test(error.message) && /ít nhất 8 ký tự/.test(error.message),
    );
  });

  it('chặn thiếu email, thiếu mật khẩu, tên quá dài, mật khẩu quá dài', () => {
    assert.throws(() => validateInput({ password: 'nhago2027' }), /Thiếu email/);
    assert.throws(() => validateInput({ email: 'a@b.vn' }), /Thiếu mật khẩu/);
    assert.throws(
      () => validateInput({ email: 'a@b.vn', name: 'x'.repeat(81), password: 'nhago2027' }),
      /Tên tối đa 80 ký tự/,
    );
    assert.throws(
      () => validateInput({ email: 'a@b.vn', password: 'x'.repeat(201) }),
      /Mật khẩu tối đa 200 ký tự/,
    );
  });
});

describe('createAdmin', () => {
  it('băm mật khẩu rồi lưu, không lưu mật khẩu thô', async () => {
    const { Model, calls } = fakeModel();
    const user = await createAdmin(
      { email: 'ADMIN@NhaGo.vn', name: 'Chủ quán', password: 'nhago2027' },
      { UserModel: Model },
    );

    assert.equal(user.email, 'admin@nhago.vn');
    assert.equal(user.passwordHash, 'bcrypt(nhago2027)');
    assert.notEqual(user.passwordHash, 'nhago2027');
    assert.equal(calls.saved.length, 1);
    assert.deepEqual(calls.queried, ['admin@nhago.vn']);
  });

  it('từ chối khi email đã tồn tại', async () => {
    const { Model, calls } = fakeModel({ existing: { email: 'admin@nhago.vn' } });

    await assert.rejects(
      () => createAdmin({ email: 'admin@nhago.vn', password: 'nhago2027' }, { UserModel: Model }),
      /đã có tài khoản/,
    );
    assert.equal(calls.saved.length, 0);
  });

  it('kiểm tra dữ liệu trước khi truy vấn CSDL', async () => {
    const { Model, calls } = fakeModel();

    await assert.rejects(
      () => createAdmin({ email: 'sai', password: '123' }, { UserModel: Model }),
      /Dữ liệu chưa hợp lệ/,
    );
    assert.deepEqual(calls.queried, []);
    assert.equal(calls.saved.length, 0);
  });
});

describe('main', () => {
  it('--help in hướng dẫn và không kết nối CSDL', async () => {
    const logs = [];
    const original = console.log;
    console.log = (...args) => logs.push(args.join(' '));

    try {
      await main(['--help']);
    } finally {
      console.log = original;
    }

    const text = logs.join('\n');
    assert.match(text, /create-admin/);
    assert.match(text, /--email/);
  });

  it('tham số lạ in hướng dẫn rồi báo lỗi', async () => {
    const original = console.error;
    console.error = () => {};

    try {
      await assert.rejects(() => main(['--khong-co']), /Tham số không hợp lệ/);
    } finally {
      console.error = original;
    }
  });
});
