
const pool = require("../config/db");

// Create a course review
const createReview = async (userId, courseId, rating, review) => {
  const result = await pool.query(
    `INSERT INTO course_reviews
      (user_id, course_id, rating, review)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, courseId, rating, review]
  );

  return result.rows[0];
};

// Get all reviews for a course
const getReviewsByCourse = async (courseId) => {
  const result = await pool.query(
    `SELECT
        cr.id,
        cr.user_id,
        cr.course_id,
        cr.rating,
        cr.review,
        cr.created_at,
        cr.updated_at,
        u.full_name AS student_name
     FROM course_reviews cr
     JOIN users u ON cr.user_id = u.id
     WHERE cr.course_id = $1
     ORDER BY cr.created_at DESC`,
    [courseId]
  );

  return result.rows;
};

// Get a student's review for a course
const getUserReview = async (userId, courseId) => {
  const result = await pool.query(
    `SELECT *
     FROM course_reviews
     WHERE user_id = $1 AND course_id = $2`,
    [userId, courseId]
  );

  return result.rows[0] || null;
};

// Update a review
const updateReview = async (reviewId, userId, rating, review) => {
  const result = await pool.query(
    `UPDATE course_reviews
     SET rating = $1,
         review = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3 AND user_id = $4
     RETURNING *`,
    [rating, review, reviewId, userId]
  );

  return result.rows[0] || null;
};

// Delete a review
const deleteReview = async (reviewId, userId) => {
  const result = await pool.query(
    `DELETE FROM course_reviews
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [reviewId, userId]
  );

  return result.rows[0] || null;
};

// Get average rating and total reviews
const getCourseRatingSummary = async (courseId) => {
  const result = await pool.query(
    `SELECT
        COUNT(*)::INTEGER AS total_reviews,
        COALESCE(ROUND(AVG(rating), 1), 0) AS average_rating
     FROM course_reviews
     WHERE course_id = $1`,
    [courseId]
  );

  return result.rows[0];
};

module.exports = {
  createReview,
  getReviewsByCourse,
  getUserReview,
  updateReview,
  deleteReview,
  getCourseRatingSummary,
};
