const db = require("./db");

const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.query(sql, params, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });

const columnExists = async (table, column) => {
  const rows = await run(
    `SELECT COUNT(*) AS count
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  return Number(rows[0].count) > 0;
};

const addColumnIfMissing = async (table, column, definition) => {
  const exists = await columnExists(table, column);
  if (!exists) {
    await run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
};

const ensureSchema = async () => {
  await addColumnIfMissing("users", "avatar_url", "VARCHAR(255) NULL");
  await addColumnIfMissing("tasks", "completed", "BOOLEAN NOT NULL DEFAULT FALSE");
  await addColumnIfMissing("tasks", "priority", "ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium'");
  await addColumnIfMissing("tasks", "deadline", "DATE NULL");
  await addColumnIfMissing("tasks", "reminder_at", "DATETIME NULL");
  await addColumnIfMissing("tasks", "category_id", "INT NULL");
  await addColumnIfMissing("tasks", "created_at", "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP");
  await addColumnIfMissing("tasks", "updated_at", "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP");
};

module.exports = ensureSchema;
