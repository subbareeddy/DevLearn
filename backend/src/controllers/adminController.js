
const pool = require("../config/db");

const {
  getAllCoursesForAdmin,
  updateCourse,
  deleteCourse,
} = require("../models/courseModel");

const {
  getAllEnrollmentsForAdmin,
  updateEnrollmentStatus,
  deleteEnrollment,
} = require("../models/enrollmentModel");

// Get Admin Dashboard Statistics
const getAdminDashboard = async (req, res) => {
  try {
    const usersResult = await pool.query(
      "SELECT COUNT(*)::INTEGER AS total_users FROM users"
    );

    const coursesResult = await pool.query(
      "SELECT COUNT(*)::INTEGER AS total_courses FROM courses"
    );

    const enrollmentsResult = await pool.query(
      "SELECT COUNT(*)::INTEGER AS total_enrollments FROM enrollments"
    );

    const categoriesResult = await pool.query(
      "SELECT COUNT(*)::INTEGER AS total_categories FROM categories"
    );

    return res.status(200).json({
      success: true,
      message: "Admin dashboard statistics retrieved successfully",
      statistics: {
        total_users: usersResult.rows[0].total_users,
        total_courses: coursesResult.rows[0].total_courses,
        total_enrollments: enrollmentsResult.rows[0].total_enrollments,
        total_categories: categoriesResult.rows[0].total_categories,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve admin dashboard statistics.",
    });
  }
};

// Get All Registered Users
const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, role, created_at
       FROM users
       ORDER BY created_at DESC`
    );

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      total_users: result.rows.length,
      users: result.rows,
    });
  } catch (error) {
    console.error("Get all users error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
};

// Update a User's Role
const updateUserRole = async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const { role } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!["admin", "student"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be either admin or student.",
      });
    }

    if (userId === req.user.userId) {
      return res.status(403).json({
        success: false,
        message: "You cannot change your own role.",
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET role = $1
       WHERE id = $2
       RETURNING id, full_name, email, role, created_at`,
      [role, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully.",
      user: result.rows[0],
    });
  } catch (error) {
    console.error("Update user role error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update user role.",
    });
  }
};

// Get All Courses for Admin
const getAdminCourses = async (req, res) => {
  try {
    const courses = await getAllCoursesForAdmin();

    return res.status(200).json({
      success: true,
      message: "All courses retrieved successfully.",
      total_courses: courses.length,
      courses,
    });
  } catch (error) {
    console.error("Get admin courses error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve courses.",
    });
  }
};

// Publish or Unpublish a Course
const updateCoursePublishStatus = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);
    const { isPublished } = req.body;

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    if (typeof isPublished !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPublished must be true or false.",
      });
    }

    const course = await updateCourse(courseId, {
      isPublished,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isPublished
        ? "Course published successfully."
        : "Course unpublished successfully.",
      course,
    });
  } catch (error) {
    console.error("Update course publication status error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update course publication status.",
    });
  }
};

// Delete a Course
const removeAdminCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.courseId);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const deletedCourse = await deleteCourse(courseId);

    if (!deletedCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully.",
    });
  } catch (error) {
    console.error("Delete admin course error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete course.",
    });
  }
};

// Get All Student Enrollments for Admin
const getAdminEnrollments = async (req, res) => {
  try {
    const enrollments = await getAllEnrollmentsForAdmin();

    return res.status(200).json({
      success: true,
      message: "All enrollments retrieved successfully.",
      total_enrollments: enrollments.length,
      enrollments,
    });
  } catch (error) {
    console.error("Get admin enrollments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve enrollments.",
    });
  }
};

// Update Student Enrollment Status (Admin Only)
const updateAdminEnrollmentStatus = async (req, res) => {
  try {
    const enrollmentId = Number(req.params.enrollmentId);
    const { status } = req.body;

    if (!Number.isInteger(enrollmentId) || enrollmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID.",
      });
    }

    const allowedStatuses = [
      "Enrolled",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment status.",
      });
    }

    const enrollment = await updateEnrollmentStatus(
      enrollmentId,
      status
    );

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enrollment status updated successfully.",
      enrollment,
    });
  } catch (error) {
    console.error("Update admin enrollment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update enrollment status.",
    });
  }
};

// Delete Student Enrollment (Admin Only)
const deleteAdminEnrollment = async (req, res) => {
  try {
    const enrollmentId = Number(req.params.enrollmentId);

    if (!Number.isInteger(enrollmentId) || enrollmentId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID.",
      });
    }

    const enrollment = await deleteEnrollment(enrollmentId);

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enrollment deleted successfully.",
      enrollment,
    });
  } catch (error) {
    console.error("Delete admin enrollment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete enrollment.",
    });
  }
};

// Export Admin Controller Functions
module.exports = {
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
  getAdminCourses,
  updateCoursePublishStatus,
  removeAdminCourse,
  getAdminEnrollments,
  updateAdminEnrollmentStatus,
  deleteAdminEnrollment,
};
