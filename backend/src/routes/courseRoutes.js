
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/adminMiddleware");

const {
  addCourse,
  getCourses,
  getCourse,
  editCourse,
  removeCourse,
} = require("../controllers/courseController");

// Public routes
router.get("/", getCourses);
router.get("/:id", getCourse);

// Admin-only routes
router.post("/", authenticateToken, authorizeAdmin, addCourse);
router.put("/:id", authenticateToken, authorizeAdmin, editCourse);
router.delete("/:id", authenticateToken, authorizeAdmin, removeCourse);

module.exports = router;
