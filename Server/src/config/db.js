const dns = require('node:dns');
const mongoose = require('mongoose');
const env = require('./env');

// Phải chạy trước mongoose.connect vì mongoose dùng resolver của Node để đọc SRV record
if (env.dnsServers.length > 0) {
  dns.setServers(env.dnsServers);
  console.log(`[db] Dùng DNS riêng cho truy vấn SRV: ${env.dnsServers.join(', ')}`);
}

const STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Kết nối MongoDB. Không làm sập server nếu thiếu URI hoặc kết nối lỗi —
 * /api/health sẽ phản ánh trạng thái thật của DB.
 */
async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn('[db] Chưa cấu hình MONGODB_URI — server chạy không có CSDL.');
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
    console.log('[db] Đã kết nối MongoDB Atlas.');
    return true;
  } catch (error) {
    console.error('[db] Kết nối thất bại:', error.message);
    return false;
  }
}

function getDbState() {
  return STATES[mongoose.connection.readyState] || 'unknown';
}

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDatabase, disconnectDatabase, getDbState, isDbReady };
