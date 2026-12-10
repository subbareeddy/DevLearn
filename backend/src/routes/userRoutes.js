const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const { getMyProfile } = require("../controllers/userController");

// Protected route
router.get("/profile", authenticateToken, getMyProfile);

module.exports = router;