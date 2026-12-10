
const pool = require("../config/db");

const lessonProgressModel = require("../models/lessonProgressModel");
const lessonModel = require("../models/lessonModel");
const courseModel = require("../models/courseModel");

// Check whether the user is an enrolled student
const canAccessCourse = async (userId, course) => {
  const result = await pool.query(
    `SELECT id
     FROM enrollments
     WHERE user_id = $1 AND course_id = $2`,
    [userId, course.id]
  );

  return result.rows.length > 0;
};

// Check whether the logged-in user is an admin
const isAdmin = async (userId) => {
  const result = await pool.query(
    "SELECT role FROM users WHERE id = $1",
    [userId]
  );

  return result.rows.length > 0 && result.rows[0].role === "admin";
};

// Mark a lesson as completed
const completeLesson = async (req, res) => {
  try {
    const userId = req.user.userId;
    const lessonId = Number(req.params.lessonId);

    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson ID.",
      });
    }

    // Admins cannot modify student learning progress
    if (await isAdmin(userId)) {
      return res.status(403).json({
        success: false,
        message: "Admins cannot modify student lesson progress.",
      });
    }

    const lesson = await lessonModel.getLessonById(lessonId);

    if (!lesson || !lesson.is_published) {
      return res.status(404).json({
        success: false,
        message: "Published lesson not found.",
      });
    }

    const course = await courseModel.getCourseById(lesson.course_id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const hasAccess = await canAccessCourse(userId, course);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You must enroll in this course to complete its lessons.",
      });
    }

    // Progress is always saved for the logged-in student
    const progress = await lessonProgressModel.markLessonCompleted(
      userId,
      lessonId
    );

    return res.status(200).json({
      success: true,
      message: "Lesson marked as completed successfully.",
      progress,
    });
  } catch (error) {
    console.error("Complete Lesson Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark lesson as completed.",
    });
  }
};

// Get progress for all lessons in a course
const getMyCourseProgress = async (req, res) => {
  try {
    const userId = req.user.userId;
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

    // Only enrolled students can view their progress
    const hasAccess = await canAccessCourse(userId, course);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You must enroll in this course to view progress.",
      });
    }

    // Fetch progress only for the logged-in student
    const lessons =
      await lessonProgressModel.getCourseLessonProgress(
        userId,
        courseId
      );

    const totalLessons = lessons.length;

    const completedLessons = lessons.filter(
      (lesson) => lesson.is_completed
    ).length;

    const pendingLessons = totalLessons - completedLessons;

    const completionPercentage =
      totalLessons === 0
        ? 0
        : Math.round((completedLessons / totalLessons) * 100);

    return res.status(200).json({
      success: true,
      message: "Course progress fetched successfully.",
      progress: {
        courseId,
        totalLessons,
        completedLessons,
        pendingLessons,
        completionPercentage,
      },
      lessons,
    });
  } catch (error) {
    console.error("Get Course Progress Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch course progress.",
    });
  }
};

module.exports = {
  completeLesson,
  getMyCourseProgress,
};
