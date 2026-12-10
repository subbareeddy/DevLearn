
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
  completeLesson,
  getMyCourseProgress,
} = require("../controllers/lessonProgressController");

// Mark a lesson as completed
router.post(
  "/lessons/:lessonId/complete",
  authenticateToken,
  completeLesson
);

// Get progress for all lessons in a course
router.get(
  "/courses/:courseId",
  authenticateToken,
  getMyCourseProgress
);

module.exports = router;
