
const pool = require("../config/db");

const authorizeAdmin = async (req, res, next) => {
  try {
    // Check whether the user is authenticated
    if (!req.user || !req.user.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    // Get the user's current role from PostgreSQL
    const result = await pool.query(
      "SELECT role FROM users WHERE id = $1",
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    const userRole = result.rows[0].role;

    // Allow only administrators
    if (userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin privileges are required.",
      });
    }

    // Continue to the admin route
    next();

  } catch (error) {
    console.error("Admin authorization error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify administrator permissions.",
    });
  }
};

module.exports = authorizeAdmin;
