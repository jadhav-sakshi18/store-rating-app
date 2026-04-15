const mysql = require('mysql2/promise');
require('dotenv').config();

console.log('🔍 Testing Database Connection...\n');
console.log('Configuration:');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'NOT SET');
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('\n');

async function testConnection() {
  try {
    console.log('Attempting to connect...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'store_rating_db',
      port: process.env.DB_PORT || 3306,
    });

    console.log('✅ Connected successfully!\n');

    // Test queries
    console.log('Testing queries:');
    
    const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
    console.log('✅ Users table:', users[0].count, 'records');

    const [stores] = await connection.query('SELECT COUNT(*) as count FROM stores');
    console.log('✅ Stores table:', stores[0].count, 'records');

    const [ratings] = await connection.query('SELECT COUNT(*) as count FROM ratings');
    console.log('✅ Ratings table:', ratings[0].count, 'records');

    console.log('\n✅ All tables accessible!\n');

    // List all users
    const [allUsers] = await connection.query('SELECT id, email, role FROM users');
    console.log('Users in database:');
    allUsers.forEach(u => console.log(`  - ${u.email} (${u.role})`));

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Connection Error:');
    console.error('Message:', error.message);
    console.error('Code:', error.code);
    console.error('\nPossible solutions:');
    
    if (error.code === 'ER_ACCESS_DENIED_FOR_USER') {
      console.error('- Check your DB_USER and DB_PASSWORD in .env');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('- Database does not exist. Run setup.sql');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('- MySQL server is not running');
    }
    
    process.exit(1);
  }
}

testConnection();