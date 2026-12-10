
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/adminMiddleware");

const {
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
  getAdminCourses,
  updateCoursePublishStatus,
  removeAdminCourse,
  getAdminEnrollments,
  updateAdminEnrollmentStatus,
  deleteAdminEnrollment,
} = require("../controllers/adminController");

const {
  getAdminAnalytics,
} = require("../controllers/adminAnalyticsController");

// Admin Dashboard
router.get(
  "/dashboard",
  authenticateToken,
  authorizeAdmin,
  getAdminDashboard
);

// Admin User Management
router.get(
  "/users",
  authenticateToken,
  authorizeAdmin,
  getAllUsers
);

router.put(
  "/users/:userId/role",
  authenticateToken,
  authorizeAdmin,
  updateUserRole
);

// Admin Course Management
router.get(
  "/courses",
  authenticateToken,
  authorizeAdmin,
  getAdminCourses
);

router.put(
  "/courses/:courseId/publish",
  authenticateToken,
  authorizeAdmin,
  updateCoursePublishStatus
);

router.delete(
  "/courses/:courseId",
  authenticateToken,
  authorizeAdmin,
  removeAdminCourse
);

// Admin Enrollment Management
router.get(
  "/enrollments",
  authenticateToken,
  authorizeAdmin,
  getAdminEnrollments
);

router.put(
  "/enrollments/:enrollmentId/status",
  authenticateToken,
  authorizeAdmin,
  updateAdminEnrollmentStatus
);

router.delete(
  "/enrollments/:enrollmentId",
  authenticateToken,
  authorizeAdmin,
  deleteAdminEnrollment
);

// Admin Analytics
router.get(
  "/analytics",
  authenticateToken,
  authorizeAdmin,
  getAdminAnalytics
);

module.exports = router;
