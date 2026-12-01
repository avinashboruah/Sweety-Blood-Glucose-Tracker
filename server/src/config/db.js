const { Pool, types } = require('pg');

// Preserve PostgreSQL DATE (OID 1082) as a plain YYYY-MM-DD calendar string.
types.setTypeParser(1082, (value) => value);

const connectionString =
  process.env.NODE_ENV === 'test'
    ? process.env.TEST_DATABASE_URL
    : process.env.DATABASE_URL;

const pool = new Pool({ connectionString });

module.exports = pool;
