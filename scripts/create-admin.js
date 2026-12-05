const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const readline = require('readline');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });

const main = async () => {
  const args = process.argv.slice(2);
  const emailArg = args[0] || '';
  const passwordArg = args[1] || '';

  const email = emailArg || (await ask('Admin email: '));
  const password = passwordArg || (await ask('Admin password (minimum 12 characters): '));

  if (!email || !email.includes('@')) {
    console.error('Please enter a valid email address.');
    rl.close();
    process.exit(1);
  }

  if (password.length < 12) {
    console.error('Password must be at least 12 characters long.');
    rl.close();
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'portfolio',
  });

  try {
    const hash = await bcrypt.hash(password, 12);
    await connection.execute(
      'INSERT INTO admins (email, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
      [email.toLowerCase(), hash]
    );

    console.log(`Admin account ready for ${email.toLowerCase()}.`);
  } catch (error) {
    console.error('Unable to create admin account:', error.message);
    process.exitCode = 1;
  } finally {
    await connection.end();
    rl.close();
  }
};

main();
