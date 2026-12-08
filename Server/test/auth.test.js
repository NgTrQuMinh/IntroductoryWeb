// Kiểm thử xác thực: token, middleware và logic service (không cần CSDL).
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, before } = require('node:test');

const env = require('../src/config/env');

env.jwtSecret = 'khoa-test-cho-auth-unit-test';
env.jwtExpiresIn = '7d';

const { User } = require('../src/model');
const { signToken, verifyToken } = require('../src/utils/token');
const { requireAuth, optionalAuth, requireAdminForInactive } = require('../src/middleware/auth');
const service = require('../src/services/auth.service');
const { loginSchema, changePasswordSchema } = require('../src/validation/auth.validation');

const USER_ID = '652f1f77bcf86cd799439011';

/** Chạy một middleware Express giả lập, trả lỗi được chuyển vào `next` (undefined = không lỗi). */
function runMiddleware(middleware, req) {
  return new Promise((resolve) => {
    middleware(req, {}, (error) => resolve(error));
  });
}

function fakeReq(headers = {}) {
  const lower = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]));
  return { get: (name) => lower[String(name).toLowerCase()] };
}

/** Thay tạm một static của model rồi khôi phục sau khi chạy xong. */
async function stubModel(statik, impl, fn) {
  const original = User[statik];
  User[statik] = impl;
  try {
    return await fn();
  } finally {
    User[statik] = original;
  }
}

async function makeUser(password = 'nhago2027') {
  const user = new User({ email: 'admin@nhago.vn', name: 'Chủ quán' });
  await user.setPassword(password);
  user.save = async () => user; // không gọi CSDL trong test
  return user;
}

function tokenFor(user) {
  return signToken(user);
}

before(() => {
  assert.ok(env.jwtSecret);
});

describe('token JWT', () => {
  it('ký token chứa sub, role, tv và hạn 7 ngày', () => {
    const user = { id: USER_ID, role: 'admin', tokenVersion: 0 };
    const payload = verifyToken(signToken(user));

    assert.equal(payload.sub, USER_ID);
    assert.equal(payload.role, 'admin');
    assert.equal(payload.tv, 0);
    assert.equal(payload.iss, 'nhago-api');
    assert.ok(payload.exp - payload.iat === 7 * 24 * 3600);
  });

  it('từ chối token bị sửa hoặc sai khoá', () => {
    const token = signToken({ id: USER_ID, role: 'admin', tokenVersion: 0 });
    assert.throws(() => verifyToken(`${token}x`), /invalid|signature/i);
    assert.throws(() => verifyToken('khong-phai-token'));
  });

  it('từ chối token đã hết hạn', () => {
    const original = env.jwtExpiresIn;
    env.jwtExpiresIn = '-1s';
    try {
      const token = signToken({ id: USER_ID, role: 'admin', tokenVersion: 0 });
      assert.throws(
        () => verifyToken(token),
        (error) => error.name === 'TokenExpiredError',
      );
    } finally {
      env.jwtExpiresIn = original;
    }
  });
});

describe('middleware requireAuth', () => {
  it('chặn khi thiếu header Authorization', async () => {
    const error = await runMiddleware(requireAuth, fakeReq());
    assert.equal(error.status, 401);
    assert.equal(error.code, 'UNAUTHORIZED');
  });

  it('chặn khi header không phải Bearer', async () => {
    const error = await runMiddleware(requireAuth, fakeReq({ authorization: 'Basic abc' }));
    assert.equal(error.status, 401);
  });

  it('chặn token không hợp lệ', async () => {
    const error = await runMiddleware(
      requireAuth,
      fakeReq({ authorization: 'Bearer abc.def.ghi' }),
    );
    assert.equal(error.status, 401);
    assert.match(error.message, /không hợp lệ/i);
  });

  it('báo hết hạn khi token quá hạn', async () => {
    const original = env.jwtExpiresIn;
    env.jwtExpiresIn = '-1s';
    let token;
    try {
      token = tokenFor({ id: USER_ID, role: 'admin', tokenVersion: 0 });
    } finally {
      env.jwtExpiresIn = original;
    }

    const error = await runMiddleware(requireAuth, fakeReq({ authorization: `Bearer ${token}` }));
    assert.equal(error.status, 401);
    assert.match(error.message, /hết hạn/i);
  });

  it('chặn khi tài khoản không còn tồn tại', async () => {
    const token = tokenFor({ id: USER_ID, role: 'admin', tokenVersion: 0 });
    const error = await stubModel(
      'findById',
      () => ({ select: () => Promise.resolve(null) }),
      () => runMiddleware(requireAuth, fakeReq({ authorization: `Bearer ${token}` })),
    );

    assert.equal(error.status, 401);
    assert.match(error.message, /không còn tồn tại/i);
  });

  it('chặn token phát hành trước khi đổi mật khẩu', async () => {
    const user = await makeUser();
    user.tokenVersion = 1; // đã đổi mật khẩu một lần
    const oldToken = tokenFor({ id: USER_ID, role: 'admin', tokenVersion: 0 });

    const error = await stubModel(
      'findById',
      () => ({ select: () => Promise.resolve(user) }),
      () => runMiddleware(requireAuth, fakeReq({ authorization: `Bearer ${oldToken}` })),
    );

    assert.equal(error.status, 401);
    assert.match(error.message, /thu hồi/i);
  });

  it('cho qua và gắn req.user khi token hợp lệ', async () => {
    const user = await makeUser();
    const token = tokenFor(user);
    const req = fakeReq({ authorization: `Bearer ${token}` });

    const error = await stubModel(
      'findById',
      () => ({ select: () => Promise.resolve(user) }),
      () => runMiddleware(requireAuth, req),
    );

    assert.equal(error, undefined);
    assert.equal(req.user, user);
  });
});

describe('middleware optionalAuth', () => {
  it('không chặn khách không có token', async () => {
    const req = fakeReq();
    assert.equal(await runMiddleware(optionalAuth, req), undefined);
    assert.equal(req.user, undefined);
  });

  it('bỏ qua token hỏng thay vì trả lỗi', async () => {
    const req = fakeReq({ authorization: 'Bearer hỏng' });
    assert.equal(await runMiddleware(optionalAuth, req), undefined);
    assert.equal(req.user, undefined);
  });

  it('gắn user khi token hợp lệ', async () => {
    const user = await makeUser();
    const req = fakeReq({ authorization: `Bearer ${tokenFor(user)}` });

    await stubModel(
      'findById',
      () => ({ select: () => Promise.resolve(user) }),
      () => runMiddleware(optionalAuth, req),
    );

    assert.equal(req.user, user);
  });
});

describe('middleware requireAdminForInactive', () => {
  it('chặn khách xem includeInactive=true', async () => {
    const error = await runMiddleware(requireAdminForInactive, {
      validated: { query: { includeInactive: true } },
    });
    assert.equal(error.status, 401);
  });

  it('cho khách xem danh sách công khai', async () => {
    const error = await runMiddleware(requireAdminForInactive, {
      validated: { query: { includeInactive: false } },
    });
    assert.equal(error, undefined);
  });

  it('cho admin xem includeInactive=true', async () => {
    const error = await runMiddleware(requireAdminForInactive, {
      validated: { query: { includeInactive: true } },
      user: { id: USER_ID },
    });
    assert.equal(error, undefined);
  });
});

describe('service.login', () => {
  it('đăng nhập đúng trả token và thông tin admin', async () => {
    const user = await makeUser();
    const data = await stubModel(
      'findByEmail',
      () => ({ select: () => Promise.resolve(user) }),
      () => service.login({ email: 'ADMIN@nhago.vn', password: 'nhago2027' }),
    );

    assert.equal(typeof data.token, 'string');
    assert.equal(data.tokenExpiresIn, '7d');
    assert.deepEqual(data.user, {
      id: String(user._id),
      email: 'admin@nhago.vn',
      name: 'Chủ quán',
      role: 'admin',
      lastLoginAt: user.lastLoginAt,
    });
    assert.ok(user.lastLoginAt instanceof Date);
    assert.equal(user.loginAttempts, 0);
    assert.equal(verifyToken(data.token).sub, String(user._id));
  });

  it('sai mật khẩu trả 401 và tăng số lần sai', async () => {
    const user = await makeUser();
    const error = await stubModel(
      'findByEmail',
      () => ({ select: () => Promise.resolve(user) }),
      () => service.login({ email: 'admin@nhago.vn', password: 'sai-mat-khau' }).catch((e) => e),
    );

    assert.equal(error.status, 401);
    assert.equal(error.code, 'UNAUTHORIZED');
    assert.match(error.message, /Email hoặc mật khẩu không đúng/);
    assert.equal(user.loginAttempts, 1);
  });

  it('khoá 15 phút sau 5 lần sai liên tiếp', async () => {
    const user = await makeUser();
    await stubModel(
      'findByEmail',
      () => ({ select: () => Promise.resolve(user) }),
      async () => {
        for (let attempt = 1; attempt <= 4; attempt += 1) {
          const error = await service
            .login({ email: 'admin@nhago.vn', password: 'sai' })
            .catch((e) => e);
          assert.equal(error.status, 401);
        }
        const fifth = await service
          .login({ email: 'admin@nhago.vn', password: 'sai' })
          .catch((e) => e);
        assert.equal(fifth.status, 429);
        assert.equal(fifth.code, 'TOO_MANY_REQUESTS');
        assert.match(fifth.message, /khoá/);
      },
    );

    assert.equal(user.isLocked(), true);
    assert.ok(user.lockedUntil > new Date());
  });

  it('tài khoản đang bị khoá thì từ chối ngay, không kiểm tra mật khẩu', async () => {
    const user = await makeUser();
    user.lockedUntil = new Date(Date.now() + 10 * 60 * 1000);
    user.verifyPassword = async () => {
      throw new Error('không được gọi verifyPassword khi đang khoá');
    };

    const error = await stubModel(
      'findByEmail',
      () => ({ select: () => Promise.resolve(user) }),
      () => service.login({ email: 'admin@nhago.vn', password: 'nhago2027' }).catch((e) => e),
    );

    assert.equal(error.status, 429);
    assert.match(error.message, /thử lại sau \d+ phút/);
  });

  it('email không tồn tại trả cùng thông báo 401', async () => {
    const error = await stubModel(
      'findByEmail',
      () => ({ select: () => Promise.resolve(null) }),
      () => service.login({ email: 'khongco@nhago.vn', password: 'abc12345' }).catch((e) => e),
    );

    assert.equal(error.status, 401);
    assert.match(error.message, /Email hoặc mật khẩu không đúng/);
  });
});

describe('service.changePassword', () => {
  async function withUser(fn) {
    const user = await makeUser();
    return stubModel(
      'findById',
      () => ({ select: () => Promise.resolve(user) }),
      () => fn(user),
    );
  }

  it('chặn khi mật khẩu hiện tại sai', async () => {
    const error = await withUser(() =>
      service
        .changePassword(USER_ID, { currentPassword: 'sai', newPassword: 'matkhaumoi123' })
        .catch((e) => e),
    );

    assert.equal(error.status, 400);
    assert.equal(error.details[0].field, 'currentPassword');
  });

  it('chặn khi mật khẩu mới trùng mật khẩu cũ', async () => {
    const error = await withUser(() =>
      service
        .changePassword(USER_ID, { currentPassword: 'nhago2027', newPassword: 'nhago2027' })
        .catch((e) => e),
    );

    assert.equal(error.status, 400);
    assert.equal(error.details[0].field, 'newPassword');
  });

  it('đổi thành công: băm mật khẩu mới và thu hồi token cũ', async () => {
    const data = await withUser(async (user) => {
      const oldToken = tokenFor(user);
      const result = await service.changePassword(USER_ID, {
        currentPassword: 'nhago2027',
        newPassword: 'matkhaumoi123',
      });
      return { result, oldToken, user };
    });

    assert.equal(await data.user.verifyPassword('matkhaumoi123'), true);
    assert.equal(await data.user.verifyPassword('nhago2027'), false);
    assert.equal(data.user.tokenVersion, 1);
    assert.equal(verifyToken(data.oldToken).tv, 0);
    assert.equal(verifyToken(data.result.token).tv, 1);
  });
});

describe('validation đăng nhập', () => {
  function messages(schema, input) {
    const result = schema.safeParse(input);
    return result.success ? [] : result.error.issues.map((issue) => issue.message);
  }

  it('chuẩn hoá email và nhận mật khẩu bất kỳ (độ dài do bcrypt/model lo)', () => {
    const parsed = loginSchema.parse({ email: ' ADMIN@NhaGo.vn ', password: 'x' });
    assert.equal(parsed.email, 'admin@nhago.vn');
  });

  it('bắt buộc email hợp lệ và mật khẩu', () => {
    assert.ok(messages(loginSchema, { password: 'abc' }).includes('Email là bắt buộc'));
    assert.ok(
      messages(loginSchema, { email: 'sai', password: 'abc' }).includes('Email không hợp lệ'),
    );
    assert.ok(messages(loginSchema, { email: 'a@b.vn' }).includes('Mật khẩu là bắt buộc'));
  });

  it('mật khẩu mới tối thiểu 8 ký tự và khác mật khẩu cũ', () => {
    assert.ok(
      messages(changePasswordSchema, { currentPassword: 'nhago2027', newPassword: '123' }).includes(
        'Mật khẩu mới cần ít nhất 8 ký tự',
      ),
    );
    assert.ok(
      messages(changePasswordSchema, {
        currentPassword: 'nhago2027',
        newPassword: 'nhago2027',
      }).includes('Mật khẩu mới phải khác mật khẩu hiện tại'),
    );
  });
});
