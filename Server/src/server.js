const app = require('./app');
const env = require('./config/env');
const { connectDatabase, disconnectDatabase, getDbState } = require('./config/db');

async function start() {
  await connectDatabase();

  const server = app.listen(env.port, () => {
    console.log(
      `[server] ${env.appName} — http://localhost:${env.port} (${env.nodeEnv}) · db: ${getDbState()}`,
    );
  });

  const shutdown = async (signal) => {
    console.log(`\n[server] Nhận ${signal}, đang dừng...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    console.error('[server] Promise bị từ chối không xử lý:', reason);
  });
}

start();
