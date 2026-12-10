
const pool = require("../config/db");

// Add course to wishlist
const addToWishlist = async (userId, courseId) => {
  const result = await pool.query(
    `INSERT INTO wishlists (user_id, course_id)
     VALUES ($1, $2)
     RETURNING *`,
    [userId, courseId]
  );

  return result.rows[0];
};

// Get all wishlist courses for a user
const getUserWishlist = async (userId) => {
  const result = await pool.query(
    `SELECT
        w.id AS wishlist_id,
        w.user_id,
        w.course_id,
        w.created_at,
        c.title,
        c.description,
        c.thumbnail_url,
        c.category,
        c.level,
        c.price,
        c.is_published
     FROM wishlists w
     JOIN courses c ON w.course_id = c.id
     WHERE w.user_id = $1
     ORDER BY w.created_at DESC`,
    [userId]
  );

  return result.rows;
};

// Check whether a course is in the user's wishlist
const checkWishlist = async (userId, courseId) => {
  const result = await pool.query(
    `SELECT *
     FROM wishlists
     WHERE user_id = $1 AND course_id = $2`,
    [userId, courseId]
  );

  return result.rows[0] || null;
};

// Remove course from wishlist
const removeFromWishlist = async (userId, courseId) => {
  const result = await pool.query(
    `DELETE FROM wishlists
     WHERE user_id = $1 AND course_id = $2
     RETURNING *`,
    [userId, courseId]
  );

  return result.rows[0] || null;
};

module.exports = {
  addToWishlist,
  getUserWishlist,
  checkWishlist,
  removeFromWishlist,
};
