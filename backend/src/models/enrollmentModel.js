
const pool = require("../config/db");

// Enroll a student in a course
const enrollStudent = async (userId, courseId) => {
  const query = `
    INSERT INTO enrollments (user_id, course_id)
    VALUES ($1, $2)
    RETURNING *;
  `;

  const result = await pool.query(query, [userId, courseId]);

  return result.rows[0];
};

// Check whether a student is already enrolled
const checkEnrollment = async (userId, courseId) => {
  const query = `
    SELECT *
    FROM enrollments
    WHERE user_id = $1 AND course_id = $2;
  `;

  const result = await pool.query(query, [userId, courseId]);

  return result.rows[0] || null;
};

// Get all courses enrolled by a student
const getStudentEnrollments = async (userId) => {
  const query = `
    SELECT
      enrollments.id AS enrollment_id,
      enrollments.user_id,
      enrollments.course_id,
      enrollments.enrolled_at,
      enrollments.status,
      courses.title,
      courses.description,
      courses.thumbnail_url,
      courses.category,
      courses.level,
      courses.price
    FROM enrollments
    INNER JOIN courses
      ON enrollments.course_id = courses.id
    WHERE enrollments.user_id = $1
    ORDER BY enrollments.enrolled_at DESC;
  `;

  const result = await pool.query(query, [userId]);

  return result.rows;
};

// Check enrollment for a particular course
const getEnrollmentByCourse = async (userId, courseId) => {
  const query = `
    SELECT *
    FROM enrollments
    WHERE user_id = $1 AND course_id = $2;
  `;

  const result = await pool.query(query, [userId, courseId]);

  return result.rows[0] || null;
};

// Get all student enrollments for admin
const getAllEnrollmentsForAdmin = async () => {
  const query = `
    SELECT
      enrollments.id AS enrollment_id,
      enrollments.user_id,
      enrollments.course_id,
      enrollments.enrolled_at,
      enrollments.status,
      users.full_name AS student_name,
      users.email AS student_email,
      courses.title AS course_title,
      courses.category,
      courses.level,
      courses.price
    FROM enrollments
    INNER JOIN users
      ON enrollments.user_id = users.id
    INNER JOIN courses
      ON enrollments.course_id = courses.id
    ORDER BY enrollments.enrolled_at DESC;
  `;

  const result = await pool.query(query);

  return result.rows;
};

// Update enrollment status (Admin only)
const updateEnrollmentStatus = async (enrollmentId, status) => {
  const query = `
    UPDATE enrollments
    SET status = $1
    WHERE id = $2
    RETURNING *;
  `;

  const result = await pool.query(query, [
    status,
    enrollmentId,
  ]);

  return result.rows[0] || null;
};

// Delete enrollment (Admin only)
const deleteEnrollment = async (enrollmentId) => {
  const query = `
    DELETE FROM enrollments
    WHERE id = $1
    RETURNING *;
  `;

  const result = await pool.query(query, [enrollmentId]);

  return result.rows[0] || null;
};

// Export all enrollment functions
module.exports = {
  enrollStudent,
  checkEnrollment,
  getStudentEnrollments,
  getEnrollmentByCourse,
  getAllEnrollmentsForAdmin,
  updateEnrollmentStatus,
  deleteEnrollment,
};
