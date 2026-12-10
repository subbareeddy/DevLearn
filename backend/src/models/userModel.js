
const pool = require("../config/db");

// Create a new user
const createUser = async (fullName, email, passwordHash) => {
  const query = `
    INSERT INTO users (full_name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, full_name, email, created_at
  `;

  const values = [fullName, email, passwordHash];

  const result = await pool.query(query, values);

  return result.rows[0];
};

// Find user by email
const findUserByEmail = async (email) => {
  const query = `
    SELECT id, full_name, email, password_hash, created_at
    FROM users
    WHERE email = $1
  `;

  const result = await pool.query(query, [email]);

  return result.rows[0] || null;
};


// Find user by ID
const findUserById = async (id) => {
  const query = `
    SELECT id, full_name, email, role, created_at
    FROM users
    WHERE id = $1
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0] || null;
};


module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
};
