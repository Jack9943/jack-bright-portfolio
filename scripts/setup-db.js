const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const main = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    const schema = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
    await connection.query(schema);

    const [[{ projectCount }]] = await connection.query(
      'SELECT COUNT(*) AS projectCount FROM projects'
    );

    if (Number(projectCount) === 0) {
      const seed = fs.readFileSync(path.join(__dirname, '..', 'seed.sql'), 'utf8');
      await connection.query(seed);
      console.log('Database schema created and sample data seeded.');
    } else {
      console.log('Database schema is ready; existing project data was preserved.');
    }
  } finally {
    await connection.end();
  }
};

main().catch((error) => {
  console.error('Unable to set up the database:', error.message);
  process.exitCode = 1;
});
