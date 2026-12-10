
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");

const {
  addWishlist,
  getMyWishlist,
  checkMyWishlist,
  removeWishlist,
} = require("../controllers/wishlistController");

// Get logged-in user's wishlist
router.get("/", authenticateToken, getMyWishlist);

// Add course to wishlist
router.post("/:courseId", authenticateToken, addWishlist);

// Check whether course is in wishlist
router.get("/check/:courseId", authenticateToken, checkMyWishlist);

// Remove course from wishlist
router.delete("/:courseId", authenticateToken, removeWishlist);

module.exports = router;
