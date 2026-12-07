const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { Message, Gallery, Appointment } = require('../src/model');

/** Trả về danh sách đường dẫn lỗi validation của document. */
async function validationErrors(doc) {
  try {
    await doc.validate();
    return [];
  } catch (error) {
    return Object.keys(error.errors);
  }
}

describe('Message', () => {
  const base = {
    name: 'Chị Lan',
    phone: '0912 345 678',
    content: 'Quán còn bàn cho 4 người tối nay không ạ?',
  };

  it('nhận tin hợp lệ, mặc định chưa đọc', async () => {
    const message = new Message(base);
    assert.deepEqual(await validationErrors(message), []);
    assert.equal(message.isRead, false);
    assert.equal(message.email, '');
  });

  it('chấp nhận số có +84 và dấu cách', async () => {
    const message = new Message({ ...base, phone: '+84 912 345 678' });
    assert.deepEqual(await validationErrors(message), []);
  });

  it('chặn số quá ngắn và nội dung dưới 10 ký tự', async () => {
    const badPhone = new Message({ ...base, phone: '12345' });
    assert.deepEqual(await validationErrors(badPhone), ['phone']);

    const shortContent = new Message({ ...base, content: 'Còn bàn?' });
    assert.deepEqual(await validationErrors(shortContent), ['content']);
  });

  it('email không bắt buộc nhưng phải đúng định dạng', async () => {
    assert.deepEqual(await validationErrors(new Message({ ...base, email: '' })), []);
    assert.deepEqual(await validationErrors(new Message({ ...base, email: 'sai-email' })), [
      'email',
    ]);
  });

  it('không trả ipHash và userAgent ra JSON', async () => {
    const message = new Message({ ...base, ipHash: 'abc123', userAgent: 'Mozilla/5.0' });
    const json = message.toJSON();
    assert.equal(json.ipHash, undefined);
    assert.equal(json.userAgent, undefined);
    assert.equal(json.phone, base.phone);
  });

  it('có index isRead + createdAt', () => {
    const indexes = Message.schema.indexes().map(([keys]) => JSON.stringify(keys));
    assert.ok(indexes.some((keys) => keys.includes('"isRead"') && keys.includes('"createdAt"')));
  });
});

describe('Gallery', () => {
  it('nhận ảnh hợp lệ, mặc định hiện và thứ tự 0', async () => {
    const image = new Gallery({ imageUrl: '/uploads/khong-gian-01.jpg' });
    assert.deepEqual(await validationErrors(image), []);
    assert.equal(image.isActive, true);
    assert.equal(image.order, 0);
  });

  it('bắt buộc có đường dẫn ảnh và thứ tự không âm', async () => {
    assert.deepEqual(await validationErrors(new Gallery({})), ['imageUrl']);
    assert.deepEqual(await validationErrors(new Gallery({ imageUrl: '/a.jpg', order: -1 })), [
      'order',
    ]);
  });

  it('có index isActive + order', () => {
    const indexes = Gallery.schema.indexes().map(([keys]) => JSON.stringify(keys));
    assert.ok(indexes.some((keys) => keys.includes('"isActive"') && keys.includes('"order"')));
  });
});

describe('Appointment', () => {
  const base = {
    name: 'Anh Tuấn',
    phone: '0987 654 321',
    service: 'Cắt tóc + gội',
    date: new Date('2027-01-05T00:00:00+07:00'),
    time: '09:30',
  };

  it('nhận lịch hợp lệ, mặc định pending', async () => {
    const appointment = new Appointment(base);
    assert.deepEqual(await validationErrors(appointment), []);
    assert.equal(appointment.status, 'pending');
  });

  it('chặn trạng thái lạ và giờ sai định dạng', async () => {
    assert.deepEqual(await validationErrors(new Appointment({ ...base, status: 'moi' })), [
      'status',
    ]);
    assert.deepEqual(await validationErrors(new Appointment({ ...base, time: '9:30' })), ['time']);
  });

  it('bắt buộc ngày hẹn và số điện thoại hợp lệ', async () => {
    const missingDate = new Appointment({ ...base, date: undefined });
    assert.deepEqual(await validationErrors(missingDate), ['date']);

    const badPhone = new Appointment({ ...base, phone: '123' });
    assert.deepEqual(await validationErrors(badPhone), ['phone']);
  });

  it('có index status + date', () => {
    const indexes = Appointment.schema.indexes().map(([keys]) => JSON.stringify(keys));
    assert.ok(indexes.some((keys) => keys.includes('"status"') && keys.includes('"date"')));
  });
});
