
const {
  enrollStudent,
  checkEnrollment,
  getStudentEnrollments,
  getEnrollmentByCourse,
} = require("../models/enrollmentModel");

const { getCourseById } = require("../models/courseModel");

// Enroll a student in a course
const createEnrollment = async (req, res) => {
  try {
    const userId = req.user.userId;
    const courseId = Number(req.params.courseId);

    // Validate course ID
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    // Check whether course exists
    const course = await getCourseById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    // Only published courses can be enrolled in
    if (!course.is_published) {
      return res.status(400).json({
        success: false,
        message: "This course is not available for enrollment.",
      });
    }

    // Check duplicate enrollment
    const existingEnrollment = await checkEnrollment(
      userId,
      courseId
    );

    if (existingEnrollment) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course.",
      });
    }

    // Create enrollment
    const enrollment = await enrollStudent(userId, courseId);

    return res.status(201).json({
      success: true,
      message: "Course enrollment successful.",
      enrollment,
    });
  } catch (error) {
    console.error("Enrollment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to enroll in course.",
    });
  }
};

// Get all courses enrolled by the logged-in student
const getMyEnrollments = async (req, res) => {
  try {
    const userId = req.user.userId;

    const enrollments = await getStudentEnrollments(userId);

    return res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
    });
  } catch (error) {
    console.error("Get enrollments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your enrollments.",
    });
  }
};

// Check enrollment status for a course
const checkMyEnrollment = async (req, res) => {
  try {
    const userId = req.user.userId;
    const courseId = Number(req.params.courseId);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const enrollment = await getEnrollmentByCourse(
      userId,
      courseId
    );

    return res.status(200).json({
      success: true,
      isEnrolled: Boolean(enrollment),
      enrollment: enrollment || null,
    });
  } catch (error) {
    console.error("Check enrollment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check enrollment status.",
    });
  }
};

module.exports = {
  createEnrollment,
  getMyEnrollments,
  checkMyEnrollment,
};
