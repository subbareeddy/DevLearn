
const pool = require("../config/db");
const courseReviewModel = require("../models/courseReviewModel");
const courseModel = require("../models/courseModel");

// Check whether the logged-in user is an Admin
const isAdmin = async (userId) => {
  const result = await pool.query(
    "SELECT role FROM users WHERE id = $1",
    [userId]
  );

  return result.rows.length > 0 && result.rows[0].role === "admin";
};

// Check whether a student is enrolled in a course
const checkEnrollment = async (userId, courseId) => {
  const result = await pool.query(
    `SELECT id FROM enrollments
     WHERE user_id = $1 AND course_id = $2`,
    [userId, courseId]
  );

  return result.rows.length > 0;
};

// Create a course review
const addReview = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot submit student course reviews.",
      });
    }

    const courseId = Number(req.params.courseId);
    const { rating, review } = req.body;

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number between 1 and 5.",
      });
    }

    if (review !== undefined && typeof review !== "string") {
      return res.status(400).json({
        success: false,
        message: "Review must be text.",
      });
    }

    const course = await courseModel.getCourseById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const enrolled = await checkEnrollment(userId, courseId);

    if (!enrolled) {
      return res.status(403).json({
        success: false,
        message: "Enroll in this course before submitting a review.",
      });
    }

    const existingReview = await courseReviewModel.getUserReview(
      userId,
      courseId
    );

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this course.",
      });
    }

    const newReview = await courseReviewModel.createReview(
      userId,
      courseId,
      rating,
      review?.trim() || ""
    );

    return res.status(201).json({
      success: true,
      message: "Course review submitted successfully.",
      review: newReview,
    });
  } catch (error) {
    console.error("Add review error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit course review.",
    });
  }
};

// Get all reviews for a course (Public)
const getCourseReviews = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const course = await courseModel.getCourseById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const reviews = await courseReviewModel.getReviewsByCourse(courseId);
    const summary =
      await courseReviewModel.getCourseRatingSummary(courseId);

    return res.status(200).json({
      success: true,
      count: reviews.length,
      summary,
      reviews,
    });
  } catch (error) {
    console.error("Get reviews error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch course reviews.",
    });
  }
};

// Get logged-in student's own review
const getMyReview = async (req, res) => {
  try {
    const userId = req.user.userId;
    const courseId = Number(req.params.courseId);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const review = await courseReviewModel.getUserReview(
      userId,
      courseId
    );

    return res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    console.error("Get my review error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your review.",
    });
  }
};

// Update own review
const editReview = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot modify student course reviews.",
      });
    }

    const reviewId = Number(req.params.id);
    const { rating, review } = req.body;

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number between 1 and 5.",
      });
    }

    if (review !== undefined && typeof review !== "string") {
      return res.status(400).json({
        success: false,
        message: "Review must be text.",
      });
    }

    const updatedReview = await courseReviewModel.updateReview(
      reviewId,
      userId,
      rating,
      review?.trim() || ""
    );

    if (!updatedReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you do not own this review.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review updated successfully.",
      review: updatedReview,
    });
  } catch (error) {
    console.error("Update review error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update review.",
    });
  }
};

// Delete own review
const removeReview = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot delete student course reviews.",
      });
    }

    const reviewId = Number(req.params.id);

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const deletedReview = await courseReviewModel.deleteReview(
      reviewId,
      userId
    );

    if (!deletedReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found or you do not own this review.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    console.error("Delete review error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete review.",
    });
  }
};

module.exports = {
  addReview,
  getCourseReviews,
  getMyReview,
  editReview,
  removeReview,
};
