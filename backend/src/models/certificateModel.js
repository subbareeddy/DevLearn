
const pool = require("../config/db");

// Generate a certificate
const createCertificate = async (
  userId,
  courseId,
  certificateNumber
) => {
  const result = await pool.query(
    `INSERT INTO certificates (
        user_id,
        course_id,
        certificate_number
    )
    VALUES ($1, $2, $3)
    ON CONFLICT (user_id, course_id)
    DO NOTHING
    RETURNING *`,
    [userId, courseId, certificateNumber]
  );

  return result.rows[0] || null;
};

// Get certificate for a specific student and course
const getCertificateByUserAndCourse = async (
  userId,
  courseId
) => {
  const result = await pool.query(
    `SELECT
        cert.*,
        c.title AS course_title,
        u.full_name AS student_name
     FROM certificates cert
     JOIN courses c ON cert.course_id = c.id
     JOIN users u ON cert.user_id = u.id
     WHERE cert.user_id = $1
       AND cert.course_id = $2`,
    [userId, courseId]
  );

  return result.rows[0] || null;
};

// Get all certificates belonging to a student
const getCertificatesByUser = async (userId) => {
  const result = await pool.query(
    `SELECT
        cert.*,
        c.title AS course_title,
        u.full_name AS student_name
     FROM certificates cert
     JOIN courses c ON cert.course_id = c.id
     JOIN users u ON cert.user_id = u.id
     WHERE cert.user_id = $1
     ORDER BY cert.issued_at DESC`,
    [userId]
  );

  return result.rows;
};

// Find a certificate using its certificate number
const getCertificateByNumber = async (certificateNumber) => {
  const result = await pool.query(
    `SELECT
        cert.certificate_number,
        cert.issued_at,
        cert.user_id,
        cert.course_id,
        c.title AS course_title,
        u.full_name AS student_name
     FROM certificates cert
     JOIN courses c ON cert.course_id = c.id
     JOIN users u ON cert.user_id = u.id
     WHERE cert.certificate_number = $1`,
    [certificateNumber]
  );

  return result.rows[0] || null;
};

module.exports = {
  createCertificate,
  getCertificateByUserAndCourse,
  getCertificatesByUser,
  getCertificateByNumber,
};
