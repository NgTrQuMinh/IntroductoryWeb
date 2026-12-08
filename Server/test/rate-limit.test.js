// Kiểm thử giới hạn tần suất (file riêng để bộ đếm không ảnh hưởng test khác).
process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { describe, it, before, after } = require('node:test');

const express = require('express');

const app = require('../src/app');
const { createLimiter } = require('../src/middleware/rateLimit');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

async function postLogin(body) {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: response.status, headers: response.headers, body: await response.json() };
}

describe('rate limit đăng nhập (10 lượt / 15 phút)', () => {
  it('10 lần đầu bị zod chặn 400, lần thứ 11 trả 429', async () => {
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const res = await postLogin({ email: 'sai-email', password: 'abc12345' });
      assert.equal(res.status, 400, `lần ${attempt} phải là 400`);
    }

    const blocked = await postLogin({ email: 'sai-email', password: 'abc12345' });

    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.success, false);
    assert.equal(blocked.body.error.code, 'TOO_MANY_REQUESTS');
    assert.match(blocked.body.error.message, /đăng nhập quá nhiều lần/);
  });
});

describe('createLimiter dùng cho route liên hệ', () => {
  it('chặn sau khi vượt số lượt và trả đúng định dạng lỗi', async () => {
    const mini = express();
    mini.get(
      '/lien-he',
      createLimiter({ windowMs: 60000, limit: 2, message: 'Thử lại sau 10 phút' }),
      (_req, res) => res.json({ success: true, data: 'ok' }),
    );

    const miniServer = mini.listen(0);
    await new Promise((resolve) => miniServer.once('listening', resolve));
    const url = `http://127.0.0.1:${miniServer.address().port}/lien-he`;

    try {
      assert.equal((await fetch(url)).status, 200);
      assert.equal((await fetch(url)).status, 200);

      const blocked = await fetch(url);
      assert.equal(blocked.status, 429);
      const body = await blocked.json();
      assert.equal(body.error.code, 'TOO_MANY_REQUESTS');
      assert.equal(body.error.message, 'Thử lại sau 10 phút');
    } finally {
      await new Promise((resolve) => miniServer.close(resolve));
    }
  });
});
