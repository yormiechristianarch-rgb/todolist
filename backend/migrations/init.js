require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { query, testConnection } = require('../src/config/database');

const createTables = async () => {
  console.log('Running database migrations...');

  // Create users table
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);
  console.log('✓ users table ready');

  // Create todos table
  await query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
      priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
      due_date TIMESTAMP WITH TIME ZONE NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);
  console.log('✓ todos table ready');

  // Indexes for performance
  await query(`
    CREATE INDEX IF NOT EXISTS idx_todos_user_id ON todos(user_id);
  `);
  await query(`
    CREATE INDEX IF NOT EXISTS idx_todos_status ON todos(status);
  `);
  await query(`
    CREATE INDEX IF NOT EXISTS idx_todos_priority ON todos(priority);
  `);
  await query(`
    CREATE INDEX IF NOT EXISTS idx_todos_due_date ON todos(due_date);
  `);
  await query(`
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  `);
  console.log('✓ Indexes created');

  // updated_at trigger function
  await query(`
    CREATE OR REPLACE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ language 'plpgsql';
  `);

  await query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at'
      ) THEN
        CREATE TRIGGER update_users_updated_at
          BEFORE UPDATE ON users
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
      END IF;
    END
    $$;
  `);

  await query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_trigger WHERE tgname = 'update_todos_updated_at'
      ) THEN
        CREATE TRIGGER update_todos_updated_at
          BEFORE UPDATE ON todos
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
      END IF;
    END
    $$;
  `);
  console.log('✓ Triggers created');

  console.log('\n✅ All migrations completed successfully!');
};

const runMigrations = async () => {
  const connected = await testConnection();
  if (!connected) {
    console.error('Cannot run migrations: database connection failed');
    process.exit(1);
  }
  try {
    await createTables();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

runMigrations();
