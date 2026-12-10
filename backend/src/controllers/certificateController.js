
const pool = require("../config/db");

const certificateModel = require("../models/certificateModel");
const courseModel = require("../models/courseModel");
const lessonProgressModel = require("../models/lessonProgressModel");

// Check whether the logged-in user is an admin
const isAdmin = async (userId) => {
  const result = await pool.query(
    "SELECT role FROM users WHERE id = $1",
    [userId]
  );

  return result.rows.length > 0 && result.rows[0].role === "admin";
};

// Generate a certificate number
const generateCertificateNumber = () => {
  const uniquePart = `${Date.now()}-${Math.floor(
    Math.random() * 100000
  )}`;

  return `DEVLEARN-${uniquePart}`;
};

// Generate a certificate after course completion
const generateCertificate = async (req, res) => {
  try {
    const userId = req.user.userId;
    const courseId = Number(req.params.courseId);

    // Admin restriction
    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot generate student certificates.",
      });
    }

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Check whether the course exists
    const course = await courseModel.getCourseById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    // Only enrolled students can generate certificates
    const enrollmentResult = await pool.query(
      `SELECT id
       FROM enrollments
       WHERE user_id = $1 AND course_id = $2`,
      [userId, courseId]
    );

    if (enrollmentResult.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "You must enroll in this course to receive a certificate.",
      });
    }

    // Get progress for all published lessons
    const lessons =
      await lessonProgressModel.getCourseLessonProgress(
        userId,
        courseId
      );

    const totalLessons = lessons.length;

    const completedLessons = lessons.filter(
      (lesson) => lesson.is_completed
    ).length;

    // Course must contain at least one published lesson
    if (totalLessons === 0) {
      return res.status(400).json({
        success: false,
        message: "This course has no published lessons yet.",
      });
    }

    // Check whether all lessons are completed
    if (completedLessons !== totalLessons) {
      return res.status(400).json({
        success: false,
        message: "Complete all course lessons before generating your certificate.",
        progress: {
          totalLessons,
          completedLessons,
          pendingLessons: totalLessons - completedLessons,
        },
      });
    }

    // Check for an existing certificate
    const existingCertificate =
      await certificateModel.getCertificateByUserAndCourse(
        userId,
        courseId
      );

    if (existingCertificate) {
      return res.status(200).json({
        success: true,
        message: "Certificate already generated.",
        certificate: existingCertificate,
      });
    }

    // Generate a new certificate
    const certificateNumber = generateCertificateNumber();

    let certificate = await certificateModel.createCertificate(
      userId,
      courseId,
      certificateNumber
    );

    // Handle a possible duplicate request
    if (!certificate) {
      certificate =
        await certificateModel.getCertificateByUserAndCourse(
          userId,
          courseId
        );
    }

    return res.status(201).json({
      success: true,
      message: "Certificate generated successfully.",
      certificate,
    });
  } catch (error) {
    console.error("Generate Certificate Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate certificate.",
    });
  }
};

// Get all certificates for the logged-in student
const getMyCertificates = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Admin restriction
    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot access student certificates.",
      });
    }

    // Fetch only the logged-in student's certificates
    const certificates =
      await certificateModel.getCertificatesByUser(userId);

    return res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  } catch (error) {
    console.error("Get Certificates Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch certificates.",
    });
  }
};

// Verify a certificate publicly
const verifyCertificate = async (req, res) => {
  try {
    const certificateNumber = req.params.certificateNumber;

    if (!certificateNumber || !certificateNumber.trim()) {
      return res.status(400).json({
        success: false,
        message: "Certificate number is required.",
      });
    }

    const certificate =
      await certificateModel.getCertificateByNumber(
        certificateNumber.trim()
      );

    if (!certificate) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: "Certificate not found. It may be invalid.",
      });
    }

    return res.status(200).json({
      success: true,
      valid: true,
      message: "Certificate is valid.",
      certificate,
    });
  } catch (error) {
    console.error("Verify Certificate Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to verify certificate.",
    });
  }
};

module.exports = {
  generateCertificate,
  getMyCertificates,
  verifyCertificate,
};
