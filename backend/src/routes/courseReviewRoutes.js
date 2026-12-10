
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
  addReview,
  getCourseReviews,
  getMyReview,
  editReview,
  removeReview,
} = require("../controllers/courseReviewController");

// Get all reviews for a course (Public)
router.get("/course/:courseId", getCourseReviews);

// Create a review (Login required)
router.post("/course/:courseId", authenticateToken, addReview);

// Get logged-in student's review
router.get(
  "/course/:courseId/my-review",
  authenticateToken,
  getMyReview
);

// Update own review (Login required)
router.put("/:id", authenticateToken, editReview);

// Delete own review (Login required)
router.delete("/:id", authenticateToken, removeReview);

module.exports = router;
