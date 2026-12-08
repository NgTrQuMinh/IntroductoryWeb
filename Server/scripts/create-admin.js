#!/usr/bin/env node
/**
 * Tạo tài khoản admin đầu tiên (hoặc thêm admin mới) với mật khẩu đã băm bcrypt.
 *
 *   npm run create-admin -- --email admin@nhago.vn --name "Chủ quán"
 *
 * Không truyền --password thì script hỏi mật khẩu 2 lần và không hiển thị ký tự.
 * Không cần nhập tay mật khẩu vào CSDL bao giờ.
 */
const readline = require('node:readline/promises');
const { parseArgs } = require('node:util');

const { connectDatabase, disconnectDatabase } = require('../src/config/db');
const { User } = require('../src/model');
const { EMAIL_RE } = require('../src/utils/validators');

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 200;
const NAME_MAX = 80;
const EMAIL_MAX = 254;
const DEFAULT_NAME = 'Quản trị viên';

const HELP = `
Tạo tài khoản admin cho website (mật khẩu được băm bcrypt, không lưu thô).

Cách dùng:
  npm run create-admin -- --email admin@nhago.vn --name "Chủ quán"

Tùy chọn:
  -e, --email <email>        Email đăng nhập (bắt buộc nếu không có terminal)
  -n, --name <tên>           Tên hiển thị (mặc định: ${DEFAULT_NAME})
  -p, --password <mật khẩu>  Không khuyến khích: lộ trong lịch sử shell
  -h, --help                 In hướng dẫn này

Ghi chú:
  - Không truyền --password: script hỏi ẩn 2 lần (an toàn hơn).
  - Chạy tự động/CI: đặt biến môi trường ADMIN_PASSWORD thay vì --password.
  - Cần cấu hình MONGODB_URI trong Server/.env trước khi chạy.
`;

/** Đọc tham số CLI. Ném lỗi nếu tham số sai (parseArgs kiểm tra giúp). */
function parseCli(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      email: { type: 'string', short: 'e' },
      name: { type: 'string', short: 'n' },
      password: { type: 'string', short: 'p' },
      help: { type: 'boolean', short: 'h', default: false },
    },
    allowPositionals: false,
    strict: true,
  });
  return values;
}

/**
 * Chuẩn hoá + kiểm tra dữ liệu. Trả object sạch hoặc ném lỗi tiếng Việt
 * liệt kê mọi trường sai cùng lúc.
 */
function validateInput({ email, name, password } = {}) {
  const cleanEmail = String(email ?? '')
    .trim()
    .toLowerCase();
  const cleanName = String(name ?? '').trim() || DEFAULT_NAME;
  const rawPassword = String(password ?? '');

  const problems = [];

  if (!cleanEmail) {
    problems.push('Thiếu email (--email)');
  } else if (cleanEmail.length > EMAIL_MAX) {
    problems.push(`Email tối đa ${EMAIL_MAX} ký tự`);
  } else if (!EMAIL_RE.test(cleanEmail)) {
    problems.push(`Email không hợp lệ: ${cleanEmail}`);
  }

  if (cleanName.length > NAME_MAX) {
    problems.push(`Tên tối đa ${NAME_MAX} ký tự`);
  }

  if (!rawPassword) {
    problems.push('Thiếu mật khẩu');
  } else if (rawPassword.length < PASSWORD_MIN) {
    problems.push(`Mật khẩu cần ít nhất ${PASSWORD_MIN} ký tự`);
  } else if (rawPassword.length > PASSWORD_MAX) {
    problems.push(`Mật khẩu tối đa ${PASSWORD_MAX} ký tự`);
  }

  if (problems.length > 0) {
    throw new Error(`Dữ liệu chưa hợp lệ:\n     - ${problems.join('\n     - ')}`);
  }

  return { email: cleanEmail, name: cleanName, password: rawPassword };
}

/**
 * Tạo admin trong CSDL. `UserModel` cho phép truyền model giả khi test offline.
 * Không kết nối CSDL ở đây — việc đó do `main()` lo.
 */
async function createAdmin(input, { UserModel = User } = {}) {
  const { email, name, password } = validateInput(input);

  const existing = await UserModel.findByEmail(email);
  if (existing) {
    throw new Error(`Email ${email} đã có tài khoản — không tạo trùng.`);
  }

  const user = new UserModel({ email, name });
  await user.setPassword(password); // bcrypt 12 vòng, xem model/user.model.js
  await user.save();

  return user;
}

function isInteractive() {
  return Boolean(process.stdin.isTTY && process.stdout.isTTY);
}

async function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

/** Nhập mật khẩu không hiển thị ký tự (chỉ dùng khi có terminal). */
function askHidden(question) {
  return new Promise((resolve, reject) => {
    if (!isInteractive()) {
      reject(new Error('Không nhập mật khẩu ẩn được: dùng --password hoặc biến ADMIN_PASSWORD'));
      return;
    }

    const { stdin, stdout } = process;
    let value = '';
    const wasRaw = stdin.isRaw;

    stdout.write(question);
    stdin.setEncoding('utf8');
    stdin.setRawMode(true);
    stdin.resume();

    const cleanup = () => {
      stdin.removeListener('data', onData);
      stdin.setRawMode(Boolean(wasRaw));
      stdin.pause();
    };

    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') {
          cleanup();
          stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u0003') {
          cleanup();
          stdout.write('\n');
          reject(new Error('Đã huỷ (Ctrl+C)'));
          return;
        }
        if (char === '\u007f' || char === '\b') {
          value = value.slice(0, -1);
        } else if (char >= ' ') {
          value += char;
        }
      }
    };

    stdin.on('data', onData);
  });
}

async function readPasswordFromTerminal() {
  const password = await askHidden(`Mật khẩu (ít nhất ${PASSWORD_MIN} ký tự): `);
  const confirm = await askHidden('Nhập lại mật khẩu: ');
  if (password !== confirm) {
    throw new Error('Mật khẩu nhập lại không khớp.');
  }
  return password;
}

async function main(argv = process.argv.slice(2)) {
  let args;
  try {
    args = parseCli(argv);
  } catch (error) {
    console.error(HELP);
    throw new Error(`Tham số không hợp lệ: ${error.message}`, { cause: error });
  }

  if (args.help) {
    console.log(HELP);
    return;
  }

  const interactive = isInteractive();
  let email = args.email;
  let name = args.name;

  if (interactive) {
    if (!email) email = await ask('Email admin: ');
    if (!name) name = await ask(`Tên hiển thị [${DEFAULT_NAME}]: `);
  }

  let password = args.password || process.env.ADMIN_PASSWORD;
  if (!password) {
    if (!interactive) {
      throw new Error(
        'Thiếu mật khẩu: dùng --password hoặc biến môi trường ADMIN_PASSWORD khi không có terminal.',
      );
    }
    password = await readPasswordFromTerminal();
  }

  // Kiểm tra trước khi kết nối CSDL để báo lỗi nhanh.
  validateInput({ email, name, password });

  const connected = await connectDatabase();
  if (!connected) {
    throw new Error('Không kết nối được MongoDB — kiểm tra MONGODB_URI trong Server/.env');
  }

  try {
    const user = await createAdmin({ email, name, password });
    console.log(`[ok] Đã tạo tài khoản admin: ${user.email} (${user.name})`);
    console.log('     Đăng nhập: POST /api/auth/login');
  } finally {
    await disconnectDatabase();
  }
}

if (require.main === module) {
  main()
    .then(() => {
      process.exitCode = 0;
    })
    .catch((error) => {
      console.error(`[loi] ${error.message}`);
      process.exitCode = 1;
    });
}

module.exports = { parseCli, validateInput, createAdmin, main, HELP };
