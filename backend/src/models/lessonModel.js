
const pool = require("../config/db");

// Create a new lesson
const createLesson = async (lessonData) => {
  const {
    courseId,
    title,
    description,
    videoUrl,
    content,
    lessonOrder,
    durationMinutes,
    isPublished,
  } = lessonData;

  const query = `
    INSERT INTO lessons (
      course_id,
      title,
      description,
      video_url,
      content,
      lesson_order,
      duration_minutes,
      is_published
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *
  `;

  const values = [
    courseId,
    title,
    description || null,
    videoUrl || null,
    content || null,
    lessonOrder,
    durationMinutes || 0,
    isPublished ?? true,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Get all published lessons of a course
const getLessonsByCourse = async (courseId) => {
  const query = `
    SELECT *
    FROM lessons
    WHERE course_id = $1
      AND is_published = TRUE
    ORDER BY lesson_order ASC
  `;

  const result = await pool.query(query, [courseId]);
  return result.rows;
};

// Get a lesson by ID
const getLessonById = async (lessonId) => {
  const query = `
    SELECT *
    FROM lessons
    WHERE id = $1
  `;

  const result = await pool.query(query, [lessonId]);
  return result.rows[0];
};

// Update a lesson
const updateLesson = async (lessonId, lessonData) => {
  const {
    title,
    description,
    videoUrl,
    content,
    lessonOrder,
    durationMinutes,
    isPublished,
  } = lessonData;

  const query = `
    UPDATE lessons
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      video_url = COALESCE($3, video_url),
      content = COALESCE($4, content),
      lesson_order = COALESCE($5, lesson_order),
      duration_minutes = COALESCE($6, duration_minutes),
      is_published = COALESCE($7, is_published),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $8
    RETURNING *
  `;

  const values = [
    title,
    description,
    videoUrl,
    content,
    lessonOrder,
    durationMinutes,
    isPublished,
    lessonId,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Delete a lesson
const deleteLesson = async (lessonId) => {
  const query = `
    DELETE FROM lessons
    WHERE id = $1
    RETURNING *
  `;

  const result = await pool.query(query, [lessonId]);
  return result.rows[0];
};

module.exports = {
  createLesson,
  getLessonsByCourse,
  getLessonById,
  updateLesson,
  deleteLesson,
};
