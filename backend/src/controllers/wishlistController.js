
const pool = require("../config/db");
const wishlistModel = require("../models/wishlistModel");
const courseModel = require("../models/courseModel");

// Check whether the logged-in user is an Admin
const isAdmin = async (userId) => {
  const result = await pool.query(
    "SELECT role FROM users WHERE id = $1",
    [userId]
  );

  return result.rows.length > 0 && result.rows[0].role === "admin";
};

// Add course to wishlist
const addWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot modify student wishlists.",
      });
    }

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

    const existingWishlist = await wishlistModel.checkWishlist(
      userId,
      courseId
    );

    if (existingWishlist) {
      return res.status(409).json({
        success: false,
        message: "Course is already in your wishlist.",
      });
    }

    const wishlist = await wishlistModel.addToWishlist(
      userId,
      courseId
    );

    return res.status(201).json({
      success: true,
      message: "Course added to wishlist successfully.",
      wishlist,
    });
  } catch (error) {
    console.error("Add wishlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add course to wishlist.",
    });
  }
};

// Get logged-in student's wishlist
const getMyWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot access student wishlists.",
      });
    }

    const wishlist = await wishlistModel.getUserWishlist(userId);

    return res.status(200).json({
      success: true,
      count: wishlist.length,
      wishlist,
    });
  } catch (error) {
    console.error("Get wishlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve wishlist.",
    });
  }
};

// Check whether a course is in student's wishlist
const checkMyWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot access student wishlists.",
      });
    }

    const courseId = Number(req.params.courseId);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const wishlist = await wishlistModel.checkWishlist(
      userId,
      courseId
    );

    return res.status(200).json({
      success: true,
      isInWishlist: Boolean(wishlist),
    });
  } catch (error) {
    console.error("Check wishlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check wishlist.",
    });
  }
};

// Remove course from student's wishlist
const removeWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot modify student wishlists.",
      });
    }

    const courseId = Number(req.params.courseId);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const removedWishlist = await wishlistModel.removeFromWishlist(
      userId,
      courseId
    );

    if (!removedWishlist) {
      return res.status(404).json({
        success: false,
        message: "Course not found in your wishlist.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course removed from wishlist successfully.",
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove course from wishlist.",
    });
  }
};

module.exports = {
  addWishlist,
  getMyWishlist,
  checkMyWishlist,
  removeWishlist,
};
