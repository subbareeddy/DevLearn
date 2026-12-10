
const pool = require("../config/db");

// Get monthly user registration statistics
const getMonthlyUserRegistrations = async () => {
  const query = `
    SELECT
      TO_CHAR(month, 'Mon YYYY') AS month,
      total_users
    FROM (
      SELECT
        DATE_TRUNC('month', created_at) AS month,
        COUNT(*)::INTEGER AS total_users
      FROM users
      WHERE created_at >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', created_at)
    ) AS monthly_users
    ORDER BY month ASC;
  `;

  const result = await pool.query(query);
  return result.rows;
};

// Get monthly enrollment statistics
const getMonthlyEnrollments = async () => {
  const query = `
    SELECT
      TO_CHAR(month, 'Mon YYYY') AS month,
      total_enrollments
    FROM (
      SELECT
        DATE_TRUNC('month', enrolled_at) AS month,
        COUNT(*)::INTEGER AS total_enrollments
      FROM enrollments
      WHERE enrolled_at >= NOW() - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', enrolled_at)
    ) AS monthly_enrollments
    ORDER BY month ASC;
  `;

  const result = await pool.query(query);
  return result.rows;
};

// Get the most popular courses
const getPopularCourses = async () => {
  const query = `
    SELECT
      courses.id AS course_id,
      courses.title AS course_title,
      COUNT(enrollments.id)::INTEGER AS total_enrollments
    FROM courses
    LEFT JOIN enrollments
      ON courses.id = enrollments.course_id
    GROUP BY courses.id, courses.title
    ORDER BY total_enrollments DESC, courses.title ASC
    LIMIT 5;
  `;

  const result = await pool.query(query);
  return result.rows;
};

// Get enrollment status statistics
const getEnrollmentStatusStatistics = async () => {
  const query = `
    SELECT
      status,
      COUNT(*)::INTEGER AS total
    FROM enrollments
    GROUP BY status
    ORDER BY status ASC;
  `;

  const result = await pool.query(query);
  return result.rows;
};

module.exports = {
  getMonthlyUserRegistrations,
  getMonthlyEnrollments,
  getPopularCourses,
  getEnrollmentStatusStatistics,
};
