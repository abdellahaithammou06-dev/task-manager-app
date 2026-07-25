const db = require("../config/db");

const findByEmail = (email, callback) => {
  db.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email], callback);
};

const createUser = (user, callback) => {
  db.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [user.name, user.email, user.password],
    callback
  );
};

const findById = (id, callback) => {
  db.query("SELECT id, name, email, avatar_url, created_at FROM users WHERE id = ? LIMIT 1", [id], callback);
};

const updateUser = (id, user, callback) => {
  db.query(
    "UPDATE users SET name = ?, email = ? WHERE id = ?",
    [user.name, user.email, id],
    callback
  );
};

const updatePassword = (id, password, callback) => {
  db.query("UPDATE users SET password = ? WHERE id = ?", [password, id], callback);
};

const updateAvatarUrl = (id, avatarUrl, callback) => {
  db.query("UPDATE users SET avatar_url = ? WHERE id = ?", [avatarUrl, id], callback);
};

module.exports = { findByEmail, createUser, findById, updateUser, updatePassword, updateAvatarUrl };
