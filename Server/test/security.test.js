// Kiểm thử lớp bảo vệ: helmet, CORS, request id, hpp, chuẩn hoá lỗi.
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, before, after } = require('node:test');

const app = require('../src/app');
const errorHandler = require('../src/middleware/errorHandler');
const ApiError = require('../src/utils/ApiError');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

async function call(path, { method = 'GET', body, headers = {}, rawBody } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...headers,
    },
    body: rawBody !== undefined ? rawBody : body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  let parsed;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }

  return { status: response.status, headers: response.headers, body: parsed };
}

describe('helmet + CORS', () => {
  it('gắn header bảo mật và ẩn X-Powered-By', async () => {
    const res = await call('/api/health');

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(res.headers.get('content-security-policy'));
    assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
  });

  it('cho phép origin trong CORS_ORIGIN', async () => {
    const res = await call('/api/health', { headers: { origin: 'http://localhost:5173' } });
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  });

  it('không cấp CORS cho origin lạ', async () => {
    const res = await call('/api/health', { headers: { origin: 'http://evil.example' } });
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  });

  it('trả lời preflight 204 với method được phép', async () => {
    const res = await call('/api/items', {
      method: 'OPTIONS',
      headers: {
        origin: 'http://localhost:5173',
        'access-control-request-method': 'POST',
        'access-control-request-headers': 'authorization,content-type',
      },
    });

    assert.equal(res.status, 204);
    assert.match(res.headers.get('access-control-allow-methods'), /POST/);
    assert.match(res.headers.get('access-control-allow-headers'), /authorization/i);
  });
});

describe('mã yêu cầu (X-Request-Id)', () => {
  it('tự sinh mã khi client không gửi', async () => {
    const res = await call('/api/health');
    assert.match(res.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
  });

  it('giữ mã hợp lệ do client gửi', async () => {
    const res = await call('/api/health', { headers: { 'x-request-id': 'req-12345678' } });
    assert.equal(res.headers.get('x-request-id'), 'req-12345678');
  });

  it('bỏ mã chứa ký tự lạ', async () => {
    const res = await call('/api/health', { headers: { 'x-request-id': 'bad id<script>' } });
    assert.notEqual(res.headers.get('x-request-id'), 'bad id<script>');
    assert.match(res.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
  });
});

describe('hpp — chống trùng tham số', () => {
  it('chỉ giữ giá trị cuối của query trùng tên', async () => {
    const res = await call('/api/items?limit=5&limit=101');
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.ok(
      res.body.error.details.some((item) => item.message === 'limit tối đa 100'),
      'phải thấy giá trị CUỐI (101) bị zod chặn',
    );
  });
});

describe('chuẩn hoá lỗi ở tầng HTTP', () => {
  it('JSON sai cú pháp → 400 INVALID_JSON', async () => {
    const res = await call('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      rawBody: '{ "email": ',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'INVALID_JSON');
  });

  it('body quá 100KB → 413 PAYLOAD_TOO_LARGE', async () => {
    const res = await call('/api/auth/login', {
      method: 'POST',
      body: { email: 'a@b.vn', password: 'x'.repeat(150 * 1024) },
    });

    assert.equal(res.status, 413);
    assert.equal(res.body.error.code, 'PAYLOAD_TOO_LARGE');
  });

  it('đường dẫn không tồn tại → 404 NOT_FOUND', async () => {
    const res = await call('/api/khong-ton-tai');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'NOT_FOUND');
  });
});

describe('errorHandler', () => {
  function fakeRes() {
    return {
      headersSent: false,
      statusCode: 200,
      headers: {},
      body: null,
      set(name, value) {
        this.headers[name.toLowerCase()] = value;
        return this;
      },
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
  }

  const req = { id: 'req-test', method: 'POST', originalUrl: '/api/items' };

  it('lỗi 5xx bị ẩn chi tiết, chỉ trả thông báo chung', () => {
    const res = fakeRes();
    errorHandler(new Error('lỗi nội bộ: chuỗi kết nối ABC'), req, res, () => {});

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.error.code, 'INTERNAL');
    assert.equal(res.body.error.message, 'Đã có lỗi xảy ra, vui lòng thử lại sau.');
    assert.equal(res.body.error.details, undefined);
    assert.equal(JSON.stringify(res.body).includes('ABC'), false);
  });

  it('giữ lỗi 4xx và details của ApiError', () => {
    const res = fakeRes();
    errorHandler(
      ApiError.badRequest('Dữ liệu không hợp lệ', [
        { field: 'price', message: 'Giá không được âm' },
      ]),
      req,
      res,
      () => {},
    );

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.details[0].field, 'price');
  });

  it('đổi lỗi validation của Mongoose sang 400 + details', () => {
    const err = new Error('validation failed');
    err.name = 'ValidationError';
    err.errors = { price: { path: 'price', message: 'Giá không được âm' } };

    const res = fakeRes();
    errorHandler(err, req, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.deepEqual(res.body.error.details, [{ field: 'price', message: 'Giá không được âm' }]);
  });

  it('CastError → 400 INVALID_ID', () => {
    const err = new Error('Cast to ObjectId failed');
    err.name = 'CastError';

    const res = fakeRes();
    errorHandler(err, req, res, () => {});

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error.code, 'INVALID_ID');
  });

  it('trùng khoá unique → 409 nêu tên trường', () => {
    const err = new Error('E11000 duplicate key');
    err.code = 11000;
    err.keyValue = { slug: 'ca-phe' };

    const res = fakeRes();
    errorHandler(err, req, res, () => {});

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.error.code, 'CONFLICT');
    assert.match(res.body.error.message, /slug/);
  });

  it('không ghi đè response khi header đã gửi', () => {
    const res = fakeRes();
    res.headersSent = true;
    let forwarded = null;

    errorHandler(new Error('muộn'), req, res, (err) => {
      forwarded = err;
    });

    assert.ok(forwarded instanceof Error);
    assert.equal(res.body, null);
  });
});
