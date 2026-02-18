const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

async function testConnection() {
  const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
  });

  try {
    console.log('Testing database connection...');
    console.log('DATABASE_URL:', process.env.DATABASE_URL);
    
    const result = await prisma.$queryRaw`SELECT version();`;
    console.log('✓ Connection successful!');
    console.log('Version:', result);
    
  } catch (error) {
    console.error('✗ Connection failed!');
    console.error('Error:', error.message);
    console.error('Code:', error.code);
    
    // Provide helpful troubleshooting
    if (error.message.includes('authentication failed')) {
      console.error('\n✗ ISSUE: PostgreSQL authentication failed');
      console.error('Possible causes:');
      console.error('1. Incorrect password in DATABASE_URL');
      console.error('2. PostgreSQL user "postgres" does not exist');
      console.error('3. Password has special characters that need URL encoding');
    } else if (error.message.includes('connect ECONNREFUSED')) {
      console.error('\n✗ ISSUE: Cannot connect to PostgreSQL server');
      console.error('Possible causes:');
      console.error('1. PostgreSQL is not running');
      console.error('2. PostgreSQL is not listening on localhost:5432');
    } else if (error.message.includes('database does not exist')) {
      console.error('\n✗ ISSUE: Database "saas_db" does not exist');
      console.error('Solution: Create the database first before running migrations');
    }
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
