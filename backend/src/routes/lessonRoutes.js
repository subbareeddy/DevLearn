
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/adminMiddleware");

const {
  addLesson,
  getCourseLessons,
  getLesson,
  editLesson,
  removeLesson,
} = require("../controllers/lessonController");

// Protected routes: Admin or enrolled students can view lessons
router.get("/course/:courseId", authenticateToken, getCourseLessons);
router.get("/:id", authenticateToken, getLesson);

// Admin-only routes: Manage lessons
router.post("/course/:courseId", authenticateToken, authorizeAdmin, addLesson);
router.put("/:id", authenticateToken, authorizeAdmin, editLesson);
router.delete("/:id", authenticateToken, authorizeAdmin, removeLesson);

module.exports = router;
