
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/adminMiddleware");

const {
  addCategory,
  getCategories,
  getCategory,
  editCategory,
  removeCategory,
  getCategoryStatistics,
} = require("../controllers/categoryController");

// Public routes
router.get("/", getCategories);
router.get("/statistics", getCategoryStatistics);
router.get("/:id", getCategory);

// Admin-only routes
router.post("/", authenticateToken, authorizeAdmin, addCategory);
router.put("/:id", authenticateToken, authorizeAdmin, editCategory);
router.delete("/:id", authenticateToken, authorizeAdmin, removeCategory);

module.exports = router;
