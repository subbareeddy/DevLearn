
const pool = require("../config/db");

// 1. Create a new course
const createCourse = async (courseData) => {
  const {
    title,
    description,
    instructorId,
    thumbnailUrl,
    category,
    level,
    price,
    isPublished,
  } = courseData;

  const query = `
    INSERT INTO courses (
      title,
      description,
      instructor_id,
      thumbnail_url,
      category,
      level,
      price,
      is_published
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
  `;

  const values = [
    title,
    description || null,
    instructorId || null,
    thumbnailUrl || null,
    category || null,
    level || null,
    price ?? 0,
    isPublished ?? false,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// 2. Get all courses
const getAllCourses = async () => {
  const query = `
    SELECT *
    FROM courses
    ORDER BY created_at DESC
  `;

  const result = await pool.query(query);
  return result.rows;
};

// 3. Get a course by ID
const getCourseById = async (id) => {
  const query = `
    SELECT *
    FROM courses
    WHERE id = $1
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
};

// 4. Update a course
const updateCourse = async (id, courseData) => {
  const {
    title,
    description,
    thumbnailUrl,
    category,
    level,
    price,
    isPublished,
  } = courseData;

  const query = `
    UPDATE courses
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      thumbnail_url = COALESCE($3, thumbnail_url),
      category = COALESCE($4, category),
      level = COALESCE($5, level),
      price = COALESCE($6, price),
      is_published = COALESCE($7, is_published),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $8
    RETURNING *
  `;

  const values = [
    title ?? null,
    description ?? null,
    thumbnailUrl ?? null,
    category ?? null,
    level ?? null,
    price ?? null,
    isPublished ?? null,
    id,
  ];

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

// 5. Delete a course
const deleteCourse = async (id) => {
  const query = `
    DELETE FROM courses
    WHERE id = $1
    RETURNING *
  `;

  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
};

// 6. Admin: Get all courses with instructor details
// Includes both published and unpublished courses.
const getAllCoursesForAdmin = async () => {
  const query = `
    SELECT
      courses.*,
      users.full_name AS instructor_name,
      users.email AS instructor_email
    FROM courses
    LEFT JOIN users
      ON courses.instructor_id = users.id
    ORDER BY courses.created_at DESC
  `;

  const result = await pool.query(query);
  return result.rows;
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getAllCoursesForAdmin,
};
