const path = require('node:path');
const dotenv = require('dotenv');

// Nạp .env ở thư mục gốc của Server
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  appName: process.env.APP_NAME || 'Website giới thiệu',
  mongoUri: (process.env.MONGODB_URI || '').trim(),
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
  // Một số máy Windows để resolver nội bộ (127.0.0.1) không trả lời truy vấn SRV
  // => không phân giải được mongodb+srv. Điền DNS_SERVERS để Node dùng DNS công cộng.
  dnsServers: (process.env.DNS_SERVERS || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean),
  // Khoá ký JWT. Bắt buộc ở production; khi phát triển có thể để trống (dùng khoá tạm).
  jwtSecret: (process.env.JWT_SECRET || '').trim(),
  // Hạn token: 7 ngày theo 0.2 mục 6.3 (F06.1)
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};

module.exports = env;
