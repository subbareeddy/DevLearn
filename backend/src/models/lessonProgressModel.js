
const pool = require("../config/db");

// Mark a lesson as completed
const markLessonCompleted = async (userId, lessonId) => {
  const result = await pool.query(
    `INSERT INTO lesson_progress (
        user_id,
        lesson_id,
        is_completed,
        completed_at,
        updated_at
    )
    VALUES ($1, $2, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)

    ON CONFLICT (user_id, lesson_id)
    DO UPDATE SET
        is_completed = TRUE,
        completed_at = COALESCE(
            lesson_progress.completed_at,
            CURRENT_TIMESTAMP
        ),
        updated_at = CURRENT_TIMESTAMP

    RETURNING *`,
    [userId, lessonId]
  );

  return result.rows[0];
};

// Get progress for one lesson
const getLessonProgress = async (userId, lessonId) => {
  const result = await pool.query(
    `SELECT *
     FROM lesson_progress
     WHERE user_id = $1 AND lesson_id = $2`,
    [userId, lessonId]
  );

  return result.rows[0] || null;
};

// Get progress for all lessons in a course
const getCourseLessonProgress = async (userId, courseId) => {
  const result = await pool.query(
    `SELECT
        l.id AS lesson_id,
        l.title,
        l.lesson_order,
        l.duration_minutes,
        COALESCE(lp.is_completed, FALSE) AS is_completed,
        lp.completed_at

     FROM lessons l

     LEFT JOIN lesson_progress lp
        ON l.id = lp.lesson_id
        AND lp.user_id = $1

     WHERE l.course_id = $2
       AND l.is_published = TRUE

     ORDER BY l.lesson_order ASC`,
    [userId, courseId]
  );

  return result.rows;
};

// Export model functions
module.exports = {
  markLessonCompleted,
  getLessonProgress,
  getCourseLessonProgress,
};
