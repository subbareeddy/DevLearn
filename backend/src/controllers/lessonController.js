
const lessonModel = require("../models/lessonModel");
const courseModel = require("../models/courseModel");
const pool = require("../config/db");

// Check whether the user is an Admin
const isAdmin = async (userId) => {
  const result = await pool.query(
    "SELECT role FROM users WHERE id = $1",
    [userId]
  );

  return result.rows.length > 0 && result.rows[0].role === "admin";
};

// Check whether the user can access a course
const canAccessCourse = async (userId, course) => {
  // Admin can access every course
  if (await isAdmin(userId)) {
    return true;
  }

  // Allow the course instructor
  if (String(course.instructor_id) === String(userId)) {
    return true;
  }

  // Otherwise, check student enrollment
  const result = await pool.query(
    `SELECT id
     FROM enrollments
     WHERE user_id = $1 AND course_id = $2`,
    [userId, course.id]
  );

  return result.rows.length > 0;
};

// Create a new lesson (Admin only)
const addLesson = async (req, res) => {
  try {
    const { courseId } = req.params;

    const {
      title,
      description,
      videoUrl,
      content,
      lessonOrder,
      durationMinutes,
      isPublished,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Lesson title is required.",
      });
    }

    if (
      !Number.isInteger(Number(lessonOrder)) ||
      Number(lessonOrder) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid lesson order.",
      });
    }

    const course = await courseModel.getCourseById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    if (!(await isAdmin(req.user.userId))) {
      return res.status(403).json({
        success: false,
        message: "Only administrators can create lessons.",
      });
    }

    const lesson = await lessonModel.createLesson({
      courseId: Number(courseId),
      title: title.trim(),
      description,
      videoUrl,
      content,
      lessonOrder: Number(lessonOrder),
      durationMinutes: Number(durationMinutes) || 0,
      isPublished: isPublished ?? true,
    });

    return res.status(201).json({
      success: true,
      message: "Lesson created successfully.",
      lesson,
    });
  } catch (error) {
    console.error("Add lesson error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create lesson.",
    });
  }
};

// Get all published lessons of a course
const getCourseLessons = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await courseModel.getCourseById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const hasAccess = await canAccessCourse(
      req.user.userId,
      course
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You must enroll in this course to view its lessons.",
      });
    }

    const lessons = await lessonModel.getLessonsByCourse(courseId);

    return res.status(200).json({
      success: true,
      count: lessons.length,
      lessons,
    });
  } catch (error) {
    console.error("Get course lessons error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch lessons.",
    });
  }
};

// Get a single published lesson
const getLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const lesson = await lessonModel.getLessonById(id);

    if (!lesson || !lesson.is_published) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found.",
      });
    }

    const course = await courseModel.getCourseById(
      lesson.course_id
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const hasAccess = await canAccessCourse(
      req.user.userId,
      course
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "You must enroll in this course to view this lesson.",
      });
    }

    return res.status(200).json({
      success: true,
      lesson,
    });
  } catch (error) {
    console.error("Get lesson error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch lesson.",
    });
  }
};

// Update a lesson (Admin only)
const editLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const existingLesson = await lessonModel.getLessonById(id);

    if (!existingLesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found.",
      });
    }

    if (!(await isAdmin(req.user.userId))) {
      return res.status(403).json({
        success: false,
        message: "Only administrators can update lessons.",
      });
    }

    const updatedLesson = await lessonModel.updateLesson(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Lesson updated successfully.",
      lesson: updatedLesson,
    });
  } catch (error) {
    console.error("Update lesson error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update lesson.",
    });
  }
};

// Delete a lesson (Admin only)
const removeLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const existingLesson = await lessonModel.getLessonById(id);

    if (!existingLesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found.",
      });
    }

    if (!(await isAdmin(req.user.userId))) {
      return res.status(403).json({
        success: false,
        message: "Only administrators can delete lessons.",
      });
    }

    await lessonModel.deleteLesson(id);

    return res.status(200).json({
      success: true,
      message: "Lesson deleted successfully.",
    });
  } catch (error) {
    console.error("Delete lesson error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete lesson.",
    });
  }
};

module.exports = {
  addLesson,
  getCourseLessons,
  getLesson,
  editLesson,
  removeLesson,
};
