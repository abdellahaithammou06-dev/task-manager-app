const db = require("../config/db");

const priorityToDb = (priority) => {
  const values = { low: "Low", medium: "Medium", high: "High" };
  return values[priority] || "Medium";
};

const taskSelect = `
  SELECT
    t.id,
    t.user_id,
    t.title,
    t.description,
    t.completed,
    LOWER(t.priority) AS priority,
    t.deadline,
    t.reminder_at,
    t.created_at,
    t.updated_at
  FROM tasks t
`;

const getAllTasks = (userId, filters, callback) => {
  const conditions = ["t.user_id = ?"];
  const values = [userId];
  const orderBy = {
    deadline: `CASE WHEN t.deadline IS NULL THEN 1 ELSE 0 END, t.deadline ASC, FIELD(t.priority, 'High', 'Medium', 'Low')`,
    priority: `FIELD(t.priority, 'High', 'Medium', 'Low'), CASE WHEN t.deadline IS NULL THEN 1 ELSE 0 END, t.deadline ASC`,
    recent: "t.created_at DESC",
    title: "t.title ASC",
    smart: `t.completed ASC, FIELD(t.priority, 'High', 'Medium', 'Low'), CASE WHEN t.deadline IS NULL THEN 1 ELSE 0 END, t.deadline ASC, t.created_at DESC`,
  };

  if (filters.search) {
    conditions.push(`(
      t.title LIKE ?
      OR t.description LIKE ?
    )`);
    values.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  if (filters.status === "completed") {
    conditions.push("t.completed = TRUE");
  }

  if (filters.status === "pending") {
    conditions.push("t.completed = FALSE");
  }

  if (["low", "medium", "high"].includes(filters.priority)) {
    conditions.push("t.priority = ?");
    values.push(priorityToDb(filters.priority));
  }

  db.query(
    `${taskSelect}
     WHERE ${conditions.join(" AND ")}
     ORDER BY ${orderBy[filters.sort] || orderBy.smart}`,
    values,
    callback
  );
};

const createTask = (task, callback) => {
  db.query(
    "INSERT INTO tasks (user_id, title, description, completed, priority, deadline, reminder_at, category_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [task.userId, task.title, task.description, false, priorityToDb(task.priority), task.deadline, task.reminderAt || null, task.categoryId || null],
    callback
  );
};

const updateTask = (id, task, callback) => {
  db.query(
    "UPDATE tasks SET title = ?, description = ?, completed = ?, priority = ?, deadline = ?, reminder_at = ?, category_id = ? WHERE id = ? AND user_id = ?",
    [
      task.title,
      task.description,
      Boolean(task.completed),
      priorityToDb(task.priority),
      task.deadline,
      task.reminderAt || null,
      task.categoryId || null,
      id,
      task.userId,
    ],
    callback
  );
};

const deleteTask = (id, userId, callback) => {
  db.query("DELETE FROM tasks WHERE id = ? AND user_id = ?", [id, userId], callback);
};

const getStats = (userId, callback) => {
  db.query(
    `SELECT
       COUNT(*) AS total,
       SUM(completed = TRUE) AS completed,
       SUM(completed = FALSE) AS pending,
       SUM(priority = 'High') AS highPriority,
       SUM(deadline IS NOT NULL AND deadline < CURDATE() AND completed = FALSE) AS overdue,
       SUM(deadline = CURDATE() AND completed = FALSE) AS dueToday
     FROM tasks
     WHERE user_id = ?`,
    [userId],
    callback
  );
};

const getTaskById = (id, userId, callback) => {
  db.query(
    `${taskSelect}
     WHERE t.id = ? AND t.user_id = ?`,
    [id, userId],
    (err, results) => {
      if (err) return callback(err);
      callback(null, results[0] || null);
    }
  );
};

module.exports = {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
  getStats,
  getTaskById,
};
