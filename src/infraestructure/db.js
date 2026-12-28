const { Pool } = require('pg');

class Database {
  constructor() {
    this.pool = new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'crud_users',
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT) || 5432,
    });
  }

  async query(queryText, params) {
    const client = await this.pool.connect();
    try {
      return await client.query(queryText, params);
    } finally {
      client.release();
    }
  }
}

module.exports = new Database();
