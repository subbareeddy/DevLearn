
const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware");
const authorizeAdmin = require("../middleware/adminMiddleware");

const {
  generateCertificate,
  getMyCertificates,
  verifyCertificate,
} = require("../controllers/certificateController");

// Student-only: Generate certificate
router.post(
  "/generate/:courseId",
  authenticateToken,
  async (req, res, next) => {
    try {
      const isAdmin = await require("../config/db").query(
        "SELECT role FROM users WHERE id = $1",
        [req.user.userId]
      );

      if (isAdmin.rows[0]?.role === "admin") {
        return res.status(403).json({
          success: false,
          message: "Admins cannot generate student certificates.",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  },
  generateCertificate
);

// Student-only: Get logged-in student's certificates
router.get(
  "/my-certificates",
  authenticateToken,
  async (req, res, next) => {
    try {
      const pool = require("../config/db");

      const result = await pool.query(
        "SELECT role FROM users WHERE id = $1",
        [req.user.userId]
      );

      if (result.rows[0]?.role === "admin") {
        return res.status(403).json({
          success: false,
          message: "Admins cannot access student certificates.",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  },
  getMyCertificates
);

// Public: Verify certificate
router.get(
  "/verify/:certificateNumber",
  verifyCertificate
);

module.exports = router;
