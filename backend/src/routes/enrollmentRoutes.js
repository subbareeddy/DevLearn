
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
  createEnrollment,
  getMyEnrollments,
  checkMyEnrollment,
} = require("../controllers/enrollmentController");

// All enrollment routes require authentication

// Enroll in a course
router.post(
  "/:courseId",
  authenticateToken,
  createEnrollment
);

// Get all courses enrolled by the logged-in student
router.get(
  "/my-courses",
  authenticateToken,
  getMyEnrollments
);

// Check enrollment status for a particular course
router.get(
  "/check/:courseId",
  authenticateToken,
  checkMyEnrollment
);

module.exports = router;
