
const pool = require("../config/db");

// Create a new category
const createCategory = async (name, description) => {
  const result = await pool.query(
    `INSERT INTO categories (name, description)
     VALUES ($1, $2)
     RETURNING *`,
    [name, description]
  );

  return result.rows[0];
};

// Get all categories
const getAllCategories = async () => {
  const result = await pool.query(
    `SELECT *
     FROM categories
     ORDER BY name ASC`
  );

  return result.rows;
};

// Get category by ID
const getCategoryById = async (id) => {
  const result = await pool.query(
    `SELECT *
     FROM categories
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
};

// Update category
const updateCategory = async (id, name, description) => {
  const result = await pool.query(
    `UPDATE categories
     SET name = $1,
         description = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3
     RETURNING *`,
    [name, description, id]
  );

  return result.rows[0] || null;
};

// Check whether courses are using a category
const hasCourses = async (categoryName) => {
  const result = await pool.query(
    `SELECT EXISTS (
       SELECT 1
       FROM courses
       WHERE category = $1
     ) AS in_use`,
    [categoryName]
  );

  return result.rows[0].in_use;
};

// Get category statistics
const getCategoryStatistics = async () => {
  const result = await pool.query(
    `SELECT
       categories.id,
       categories.name,
       categories.description,
       COUNT(courses.id)::INTEGER AS course_count
     FROM categories
     LEFT JOIN courses
       ON courses.category = categories.name
     GROUP BY
       categories.id,
       categories.name,
       categories.description
     ORDER BY categories.name ASC`
  );

  return result.rows;
};

// Delete category
const deleteCategory = async (id) => {
  const result = await pool.query(
    `DELETE FROM categories
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result.rows[0] || null;
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  hasCourses,
  getCategoryStatistics,
  deleteCategory,
};
